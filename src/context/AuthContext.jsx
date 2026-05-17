import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userDepartment, setUserDepartment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setCurrentUser(session.user);
        fetchUserRole(session.user.id, session.user.user_metadata);
      } else {
        setLoading(false);
      }
    });

    // Listen for changes on auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          setCurrentUser(session.user);
          fetchUserRole(session.user.id, session.user.user_metadata);
        } else {
          setCurrentUser(null);
          setUserRole(null);
          setUserDepartment(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserRole = async (userId, userMetadata = null) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role, department')
        .eq('user_id', userId)
        .maybeSingle();
        
      if (error) throw error;

      if (data) {
        setUserRole(data.role);
        setUserDepartment(data.department || 'General');
      } else {
        // Fallback: Check if we have role/department in metadata (new user signup fallback)
        if (userMetadata && userMetadata.role) {
          const fallbackRole = userMetadata.role;
          const fallbackDept = userMetadata.department || 'General';
          
          setUserRole(fallbackRole);
          setUserDepartment(fallbackDept);

          // Attempt to auto-insert the user_role into the database
          try {
            await supabase.from('user_roles').insert([
              {
                user_id: userId,
                role: fallbackRole,
                department: fallbackDept,
                email: userMetadata.email || null
              }
            ]);
          } catch (insertErr) {
            console.warn('Auto-insertion of user role from metadata failed:', insertErr);
          }
        } else {
          setUserRole('owner'); 
          setUserDepartment('General');
        }
      }
    } catch (err) {
      console.error('Error fetching role and department:', err);
      setUserRole('owner'); // Fail-safe
      setUserDepartment('General');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  const logout = async () => {
    try {
      sessionStorage.clear();
      localStorage.removeItem('supabase.auth.token');
    } catch (e) {
      console.warn('Storage clear failed:', e);
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ currentUser, userRole, userDepartment, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
