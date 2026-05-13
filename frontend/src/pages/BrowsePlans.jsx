import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { OPERATORS as mockOperators, PLANS as mockPlans } from '../mockData';
import { 
  Wifi, 
  Phone, 
  Plane, 
  Clapperboard, 
  Globe, 
  Users, 
  MessageSquare, 
  Search, 
  Inbox,
  Zap
} from 'lucide-react';

const BrowsePlans = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedOp, setSelectedOp] = useState(mockOperators[0]?.id || '');
  const [category, setCategory] = useState('Recommended');

  const categories = ['Recommended', 'Data', 'Voice', 'International'];

  const relatedBlocks = {
    Recommended: [
      { icon: <Wifi size={20} />, title: 'Best Data Packs', detail: 'Top plans for streaming & browsing' },
      { icon: <Phone size={20} />, title: 'Unlimited Voice', detail: 'Clear calls with great validity' },
      { icon: <Plane size={20} />, title: 'International Roaming', detail: 'Stay connected worldwide' },
    ],
    Data: [
      { icon: <Wifi size={20} />, title: 'Data Booster', detail: 'Extra high-speed data for your day' },
      { icon: <Clapperboard size={20} />, title: 'Streaming Friendly', detail: 'Plans optimized for video and music' },
      { icon: <Globe size={20} />, title: 'Night Pack', detail: 'Additional data for late-night browsing' },
    ],
    Voice: [
      { icon: <Phone size={20} />, title: 'Unlimited Calls', detail: 'Talk freely with reliable voice packs' },
      { icon: <Users size={20} />, title: 'Family Plans', detail: 'Save more on multiple numbers' },
      { icon: <MessageSquare size={20} />, title: 'SMS Add-Ons', detail: 'Need more texts? Grab a low-cost bundle' },
    ],
    International: [
      { icon: <Plane size={20} />, title: 'Roaming Packs', detail: 'Stay connected while traveling abroad' },
      { icon: <Globe size={20} />, title: 'International SMS', detail: 'Low-cost messages overseas' },
      { icon: <Phone size={20} />, title: 'Global Talk', detail: 'Cheaper calling rates to international numbers' },
    ],
  };

  const filteredPlans = useMemo(() => {
    return mockPlans.filter(p => 
      p.operatorId === selectedOp && 
      (category === 'Recommended' || p.category === category) &&
      (p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()))
    );
  }, [selectedOp, category, search]);

  return (
    <div className="browse-plans">
      {/* Header Section */}
      <header style={{ marginBottom: '3rem' }}>
        <span className="subtitle">Smart Recharge</span>
        <h1 style={{ marginTop: '0.5rem', marginBottom: '0.75rem' }}>Choose your plan</h1>
        <p className="desc">Explore the best mobile plans tailored for your needs. Stay connected with OmniCharge.</p>
      </header>

      {/* Search Bar */}
      <div className="search-wrapper">
        <span className="search-icon">
          <Search size={18} />
        </span>
        <input 
          type="text" 
          placeholder="Search for plans, validity, or price..." 
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Operator Selection */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Select Operator</h3>
        <div className="pill-grid">
          {mockOperators.map(op => (
            <button 
              key={op.id} 
              className={`pill ${selectedOp === op.id ? 'active' : ''}`}
              onClick={() => setSelectedOp(op.id)}
            >
              {op.name}
            </button>
          ))}
        </div>
      </div>

      {/* Categories Tabs */}
      <div className="tabs">
        {categories.map(cat => (
          <div 
            key={cat} 
            className={`tab ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </div>
        ))}
      </div>

      {/* Category Related Stuff */}
      <div className="related-blocks">
        {(relatedBlocks[category] || []).map(item => (
          <div key={item.title} className="related-card">
            <div className="related-icon" style={{ color: 'var(--primary)' }}>{item.icon}</div>
            <div>
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Plans Grid */}
      <div className="plans-grid">
        {filteredPlans.length > 0 ? filteredPlans.map(plan => (
          <div className="card plan-card" key={plan.id}>
            <div>
              <div className="icon-box" style={{ color: 'var(--primary)' }}>
                <Zap size={20} fill="currentColor" />
              </div>
              <h3 style={{ margin: '0 0 0.5rem' }}>{plan.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{plan.description}</p>
            </div>
            
            <div className="price-row">
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', fontWeight: 700, textTransform: 'uppercase' }}>Validity</div>
                <div style={{ fontWeight: 800 }}>{plan.validity} Days</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>₹{plan.price}</div>
              </div>
            </div>

            <button 
              className="btn btn-primary btn-full" 
              style={{ marginTop: '1.5rem' }}
              onClick={() => navigate('/recharge', { state: { plan } })}
            >
              Recharge Now
            </button>
          </div>
        )) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-faint)' }}>
            <div style={{ marginBottom: '1rem', color: 'var(--border)' }}>
              <Inbox size={48} />
            </div>
            <p>No plans found for the selected criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowsePlans;
