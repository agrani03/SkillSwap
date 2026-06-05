import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { skillsAPI } from '../../api/skills';
import SkillTag from '../common/SkillTag';

const SkillSelector = ({ selectedSkills = [], onChange, variant = 'neutral', maxSelection = null }) => {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const data = await skillsAPI.getAllSkills();
        setSkills(data);
      } catch (err) {
        console.error("Failed to load skills", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  // Group skills by category
  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const handleSelect = (skill) => {
    if (selectedSkills.find(s => s.id === skill.id)) return; // Already selected
    if (maxSelection && selectedSkills.length >= maxSelection) return;
    onChange([...selectedSkills, skill]);
    setSearch(''); // clear search on select
  };

  const handleRemove = (skillId) => {
    onChange(selectedSkills.filter(s => s.id !== skillId));
  };

  const filteredSkills = search.trim() === '' 
    ? [] 
    : skills.filter(s => 
        s.name.toLowerCase().includes(search.toLowerCase()) && 
        !selectedSkills.find(selected => selected.id === s.id)
      ).slice(0, 5);

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills (e.g. Python, Figma)..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-shadow"
        />
        
        {/* Dropdown Results */}
        {search.trim() !== '' && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {filteredSkills.length > 0 ? (
              <ul className="py-2">
                {filteredSkills.map(skill => (
                  <li 
                    key={skill.id}
                    onClick={() => handleSelect(skill)}
                    className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex justify-between items-center text-sm"
                  >
                    <span className="font-medium text-slate-700">{skill.name}</span>
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">{skill.category}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-3 text-sm text-slate-500 text-center">No skills found.</div>
            )}
          </div>
        )}
      </div>

      {/* Selected Tags */}
      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
          {selectedSkills.map(skill => (
            <SkillTag 
              key={skill.id} 
              name={skill.name} 
              variant={variant} 
              removable 
              onRemove={() => handleRemove(skill.id)} 
            />
          ))}
          {maxSelection && (
            <div className="w-full text-right mt-1">
              <span className={`text-xs ${selectedSkills.length >= maxSelection ? 'text-red-500' : 'text-slate-400'}`}>
                {selectedSkills.length} / {maxSelection} selected
              </span>
            </div>
          )}
        </div>
      )}

      {/* Suggested Categories (only show when not searching) */}
      {search.trim() === '' && !loading && (
        <div className="space-y-4 max-h-48 overflow-y-auto scrollbar-hide pr-2">
          {Object.entries(groupedSkills).map(([category, catSkills]) => {
            const availableSkills = catSkills.filter(s => !selectedSkills.find(sel => sel.id === s.id));
            if (availableSkills.length === 0) return null;
            
            return (
              <div key={category}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{category}</p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSkills.map(skill => (
                    <button
                      key={skill.id}
                      onClick={() => handleSelect(skill)}
                      className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-medium rounded-full hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                    >
                      + {skill.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SkillSelector;
