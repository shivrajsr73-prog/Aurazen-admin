import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Users, ShoppingCart, IndianRupee, 
  ArrowUpRight, ArrowDownRight, Download, Loader2 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { supabase } from '../supabase';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-dark-900/90 backdrop-blur-md border border-brand-cyan/30 p-4 rounded-2xl shadow-[0_0_25px_rgba(var(--accent-cyan-rgb),0.15)] transition-all duration-300 transform scale-100 flex flex-col min-w-[140px] animate-in fade-in zoom-in-95 duration-200">
        <p className="text-[9px] text-gray-500 font-mono font-black uppercase tracking-widest mb-1.5">Ledger Scanner</p>
        <p className="text-sm font-black text-white uppercase tracking-wider">{label}</p>
        <p className="text-xs font-black text-brand-cyan mt-1.5 font-mono">
          REVENUE: <span className="text-white font-sans font-bold">₹{payload[0].value.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    avgOrderValue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredData, setHoveredData] = useState({ name: 'Sun', revenue: 8200 }); // Default to last data point

  const handleChartInteraction = (e) => {
    if (e && e.activePayload && e.activePayload.length > 0) {
      setHoveredData(e.activePayload[0].payload);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Stats
      const { data: orders, error: oErr } = await supabase.from('orders').select('total_amount, status');
      const { count: customerCount, error: cErr } = await supabase.from('customers').select('*', { count: 'exact', head: true });
      
      if (oErr || cErr) throw oErr || cErr;

      const totalRevenue = orders.reduce((acc, curr) => acc + (curr.status !== 'Cancelled' ? parseFloat(curr.total_amount) : 0), 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      setStats({
        totalRevenue,
        totalOrders,
        totalCustomers: customerCount || 0,
        avgOrderValue
      });

      // 2. Fetch Recent Orders
      const { data: recent, error: rErr } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (rErr) throw rErr;
      setRecentOrders(recent || []);

    } catch (error) {
      console.error('Dashboard Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const chartData = [
    { name: 'Mon', revenue: 4500 },
    { name: 'Tue', revenue: 5200 },
    { name: 'Wed', revenue: 4800 },
    { name: 'Thu', revenue: 6100 },
    { name: 'Fri', revenue: 5900 },
    { name: 'Sat', revenue: 7500 },
    { name: 'Sun', revenue: 8200 },
  ];

  const exportReport = () => {
    const reportData = `AuraX Admin Report - ${new Date().toLocaleDateString()}\n\nTotal Revenue: ₹${stats.totalRevenue.toFixed(2)}\nTotal Orders: ${stats.totalOrders}\nTotal Customers: ${stats.totalCustomers}\nAvg Order Value: ₹${stats.avgOrderValue.toFixed(2)}`;
    const blob = new Blob([reportData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AuraX_Financial_Report_${new Date().toISOString().slice(0,10)}.txt`;
    link.click();
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
            Dashboard
            {loading && <Loader2 className="animate-spin text-brand-cyan" size={24} />}
          </h1>
          <p className="text-gray-400 mt-1 font-medium italic">Command center for your cyberpunk empire.</p>
        </div>
        <button 
          onClick={exportReport}
          className="flex items-center gap-2 bg-brand-cyan text-black px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-brand-cyan/90 transition-all shadow-[0_0_20px_rgba(var(--accent-cyan-rgb),0.15)] active:scale-95"
        >
          <Download size={18} />
          <span>Download Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, trend: '+12.5%', isUp: true, color: 'text-brand-cyan' },
          { label: 'Orders', value: stats.totalOrders, icon: ShoppingCart, trend: '+8.2%', isUp: true, color: 'text-white' },
          { label: 'Customers', value: stats.totalCustomers, icon: Users, trend: '+14.1%', isUp: true, color: 'text-green-400' },
          { label: 'Conversion', value: '3.2%', icon: TrendingUp, trend: '-2.4%', isUp: false, color: 'text-brand-cyan' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-dark-800 border border-white/5 p-6 rounded-3xl shadow-xl hover:border-brand-cyan/20 transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-dark-900 rounded-2xl group-hover:bg-brand-cyan/10 transition-colors">
                <stat.icon size={24} className={stat.color} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${stat.isUp ? 'text-green-400' : 'text-red-400'}`}>
                {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <h3 className="text-gray-500 font-black text-[10px] uppercase tracking-[0.2em] mb-1">{stat.label}</h3>
            <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-dark-800 border border-white/5 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Revenue Analytics</h2>
              {hoveredData ? (
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-ping"></span>
                  <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    Ledger Scanner: <span className="text-brand-cyan font-black">{hoveredData.name}</span> — <span className="text-white font-black">₹{hoveredData.revenue.toLocaleString()}</span>
                  </p>
                </div>
              ) : (
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1.5">
                  Hover points to scanner ledger data
                </p>
              )}
            </div>
            <select className="bg-dark-900 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-gray-400 outline-none focus:border-brand-cyan">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart 
                data={chartData}
                onMouseMove={handleChartInteraction}
                onClick={handleChartInteraction}
              >
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-cyan)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(var(--white-rgb), 0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#9E8F7C" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#9E8F7C" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  content={<CustomTooltip />}
                  shared={false}
                  cursor={false}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="var(--accent-cyan)" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                  activeDot={{ 
                    r: 6, 
                    stroke: 'var(--accent-cyan)', 
                    strokeWidth: 3, 
                    fill: 'var(--bg-primary)', 
                    className: 'chart-active-dot' 
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-dark-800 border border-white/5 p-8 rounded-[2rem] shadow-2xl">
          <h2 className="text-xl font-black text-white uppercase tracking-widest mb-8">Recent Activity</h2>
          <div className="space-y-6">
            {recentOrders.map((order, i) => (
              <div key={order.id} className="flex items-center gap-4 group">
                <div className="w-12 h-12 bg-dark-900 rounded-2xl flex items-center justify-center font-black text-xs text-brand-cyan border border-white/5">
                  {order.customer_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-sm group-hover:text-brand-cyan transition-colors">{order.customer_name}</p>
                  <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest">Ordered ₹{parseFloat(order.total_amount).toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg ${
                    order.status === 'Delivered' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
            {recentOrders.length === 0 && (
              <p className="text-center text-gray-600 font-black uppercase tracking-widest py-10 opacity-30">No Recent Activity</p>
            )}
          </div>
          <button className="w-full mt-10 py-4 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-white/5 transition-all">
            View All Transactions
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
