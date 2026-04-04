import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, ArrowRight, AlertCircle, Clock, User, MapPin, Filter } from 'lucide-react';

const BinDataTable = ({ bins, onAction, showActionColumn = true }) => {
  const [sortConfig, setSortConfig] = useState({ key: 'fillLevel', direction: 'desc' });
  const [filterTab, setFilterTab] = useState('All');
  const [updatedBinIds, setUpdatedBinIds] = useState(new Set());
  const prevBinsRef = useRef(bins);

  // Track updated bins for flashing effect
  useEffect(() => {
    const updatedIds = new Set();
    bins.forEach((bin, index) => {
      const prevBin = prevBinsRef.current.find(b => b.id === bin.id);
      if (prevBin && prevBin.fillLevel !== bin.fillLevel) {
        updatedIds.add(bin.id);
      }
    });

    if (updatedIds.size > 0) {
      setUpdatedBinIds(updatedIds);
      const timer = setTimeout(() => setUpdatedBinIds(new Set()), 500);
      return () => clearTimeout(timer);
    }
    prevBinsRef.current = bins;
  }, [bins]);

  const sortedAndFilteredBins = useMemo(() => {
    let result = [...bins];

    // Filtering
    if (filterTab !== 'All') {
      result = result.filter(bin => bin.status.toLowerCase() === filterTab.toLowerCase());
    }

    // Sorting
    result.sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      if (sortConfig.key === 'location') {
        valA = a.location + a.area;
        valB = b.location + b.area;
      }

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [bins, sortConfig, filterTab]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const statusCounts = useMemo(() => {
    return {
      All: bins.length,
      Alert: bins.filter(b => b.status.toLowerCase() === 'alert' || b.status.toLowerCase() === 'critical').length,
      Warning: bins.filter(b => b.status.toLowerCase() === 'warning').length,
      Normal: bins.filter(b => b.status.toLowerCase() === 'normal').length,
    };
  }, [bins]);

  const getProgressColor = (fill) => {
    if (fill >= 80) return '#EF4444'; // Red
    if (fill >= 60) return '#F59E0B'; // Amber
    return '#10B981'; // Green
  };

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) return <ChevronUp className="w-3 h-3 text-slate-300 opacity-50" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3 text-primary" /> : <ChevronDown className="w-3 h-3 text-primary" />;
  };

  return (
    <div className="space-y-4">
      {/* Table Header Row */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-transparent px-2 py-1">
        <h3 className="text-sm font-bold text-navy mb-4 md:mb-0">All Bins — Live Status</h3>
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Alert', 'Warning', 'Normal'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center gap-2 ${
                filterTab === tab 
                  ? 'bg-teal-600 text-white shadow-md' 
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${filterTab === tab ? 'bg-white/20' : 'bg-slate-100'}`}>
                {statusCounts[tab]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Wrapper */}
      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-[#F8FAFC]">
                {[
                  { label: 'Bin ID', key: 'id' },
                  { label: 'Location', key: 'location' },
                  { label: 'Fill Level', key: 'fillLevel', sortable: true },
                  { label: 'Status', key: 'status' },
                  { label: 'Predicted Full', key: 'id' }, // Just text for now
                  { label: 'Assigned Worker', key: 'worker' },
                  ...(showActionColumn ? [{ label: 'Action', key: null }] : [])
                ].map((col, index) => (
                  <th 
                    key={index} 
                    className={`px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider cursor-pointer select-none ${col.key ? 'hover:text-navy transition-colors' : 'cursor-default'}`}
                    onClick={() => col.key && requestSort(col.key)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {col.sortable && <SortIcon column={col.key} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {sortedAndFilteredBins.map((bin) => {
                  const isAlert = bin.status.toLowerCase() === 'alert' || bin.status.toLowerCase() === 'critical';
                  const isWarning = bin.status.toLowerCase() === 'warning';
                  const isFlashing = updatedBinIds.has(bin.id);

                  return (
                    <motion.tr
                      layout
                      key={bin.id}
                      initial={{ opacity: 0 }}
                      animate={{ 
                        opacity: 1,
                        backgroundColor: isFlashing 
                          ? '#FEF9C3' // Yellow flash
                          : isAlert ? '#FFF5F5' : '#FFFFFF' 
                      }}
                      transition={{ duration: isFlashing ? 0.2 : 0.5 }}
                      className={`border-b border-[#F8FAFC] transition-colors duration-100 ${
                        isAlert ? 'hover:bg-[#FEF2F2]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {/* Bin ID */}
                      <td className="px-6 py-4">
                        <span className="bg-[#F1F5F9] rounded-[5px] px-[7px] py-[2px] text-[11px] font-bold text-navy font-mono">
                          {bin.id}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-[12px] font-medium text-[#0F172A] leading-tight">{bin.location}</span>
                          <span className="text-[10px] text-[#94A3B8] uppercase font-bold tracking-tight">{bin.area}</span>
                        </div>
                      </td>

                      {/* Fill Level */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-[50px] md:w-[80px] h-[5px] bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${bin.fillLevel}%` }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: getProgressColor(bin.fillLevel) }}
                              transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                            />
                          </div>
                          <span 
                            className="text-[12px] font-bold tabular-nums shrink-0"
                            style={{ color: getProgressColor(bin.fillLevel) }}
                          >
                            {bin.fillLevel}%
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold gap-1.5 ${
                          isAlert ? 'bg-[#FEF2F2] text-[#DC2626]' : 
                          isWarning ? 'bg-[#FFFBEB] text-[#D97706]' : 
                          'bg-[#F0FDF4] text-[#16A34A]'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${
                             isAlert ? 'bg-[#DC2626]' : 
                             isWarning ? 'bg-[#D97706]' : 
                             'bg-[#16A34A]'
                          }`} />
                          {bin.status.toUpperCase()}
                        </div>
                      </td>

                      {/* Predicted Full */}
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className={`text-[11px] ${isAlert ? 'text-red-500 font-semibold' : 'text-[#64748B]'}`}>
                          {isAlert ? 'Overflowing!' : `~${Math.round((100 - bin.fillLevel) / 5)} hrs`}
                        </span>
                      </td>

                      {/* Assigned Worker */}
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="bg-[#F0FDF9] text-[#0D9488] rounded-[5px] px-2 py-1 text-[10px] font-bold">
                          {bin.worker || bin.worker_id || 'WKR_042'}
                        </span>
                      </td>

                      {/* Action */}
                      {showActionColumn && (
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => onAction?.('dispatch', bin)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[10px] font-bold text-slate-500 hover:bg-[#F0FDF9] hover:border-[#0D9488] hover:text-[#0D9488] transition-all"
                          >
                            <span className="hidden sm:inline">Dispatch</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      )}
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BinDataTable;
