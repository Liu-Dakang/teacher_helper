import React, { useState, useMemo } from 'react';
import { BaseEntity, ColumnDefinition } from '../types';
import { PlusIcon, PrinterIcon, TrashIcon, EditIcon, CheckIcon } from './Icons';

interface GenericManagerProps<T extends BaseEntity> {
  title: string;
  data: T[];
  columns: ColumnDefinition<T>[];
  onSave: (item: T) => void;
  onDelete: (id: string) => void;
  // An optional custom print renderer. If not provided, a default table is used.
  renderPrintHeader?: () => React.ReactNode;
}

export const GenericManager = <T extends BaseEntity>({
  title,
  data,
  columns,
  onSave,
  onDelete,
  renderPrintHeader,
}: GenericManagerProps<T>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<T> | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Form State
  const [formData, setFormData] = useState<Partial<T>>({});

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: T) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData) return;
    
    const itemToSave = {
      ...formData,
      id: editingItem?.id || crypto.randomUUID(),
    } as T;

    onSave(itemToSave);
    setIsModalOpen(false);
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const toggleAll = () => {
    if (selectedIds.size === data.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.map(d => d.id)));
    }
  };

  const handlePrint = () => {
    if (selectedIds.size === 0) {
      alert("请先选择要打印的记录 (Please select records to print)");
      return;
    }
    window.print();
  };

  const itemsToPrint = useMemo(() => {
    return data.filter(item => selectedIds.has(item.id));
  }, [data, selectedIds]);

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-slate-200 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
          <p className="text-sm text-slate-500">共 {data.length} 条记录</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 transition-colors shadow-sm"
          >
            <PlusIcon className="w-4 h-4" />
            <span>新增</span>
          </button>
          <button
            onClick={handlePrint}
            disabled={selectedIds.size === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors shadow-sm border ${
              selectedIds.size === 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300'
            }`}
          >
            <PrinterIcon className="w-4 h-4" />
            <span>打印选选 ({selectedIds.size})</span>
          </button>
        </div>
      </div>

      {/* Main Table (Screen View) */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-700 font-medium border-b border-slate-200">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                    checked={data.length > 0 && selectedIds.size === data.length}
                    onChange={toggleAll}
                  />
                </th>
                {columns.map((col) => (
                  <th key={col.key as string} className="p-4 whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
                <th className="p-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} className="p-8 text-center text-slate-500">
                    暂无数据，请点击“新增”添加。
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-primary focus:ring-primary"
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelection(item.id)}
                      />
                    </td>
                    {columns.map((col) => (
                      <td key={col.key as string} className="p-4 whitespace-nowrap text-slate-700">
                        {String(item[col.key] || '-')}
                      </td>
                    ))}
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1 text-slate-500 hover:text-primary rounded hover:bg-blue-50"
                          title="编辑"
                        >
                          <EditIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('确定要删除吗？')) onDelete(item.id);
                          }}
                          className="p-1 text-slate-500 hover:text-danger rounded hover:bg-red-50"
                          title="删除"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print View (Hidden on Screen, Visible on Print) */}
      <div className="print-only">
        {renderPrintHeader ? (
            renderPrintHeader()
        ) : (
             <div className="text-center mb-8">
                <h1 className="text-2xl font-bold mb-2">{title}</h1>
            </div>
        )}
       
        <table className="w-full text-sm border-collapse border border-black">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black p-2 text-center w-12">序号</th>
              {columns.map((col) => (
                <th key={col.key as string} className="border border-black p-2 text-center">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {itemsToPrint.map((item, index) => (
              <tr key={item.id}>
                <td className="border border-black p-2 text-center">{index + 1}</td>
                {columns.map((col) => (
                  <td key={col.key as string} className="border border-black p-2">
                    {String(item[col.key] || '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Print Footer Helper */}
        <div className="mt-8 flex justify-between text-xs">
           <span>打印日期: {new Date().toLocaleDateString()}</span>
           <span>页码: 1/1</span>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm no-print">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-semibold text-slate-800">
                {editingItem ? '编辑记录' : '新增记录'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="grid gap-4">
                {columns.map((col) => (
                  <div key={col.key as string}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {col.label}
                    </label>
                    {col.type === 'textarea' ? (
                      <textarea
                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring focus:ring-primary/20 p-2 border"
                        rows={3}
                        value={String(formData[col.key] || '')}
                        onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                      />
                    ) : col.type === 'select' ? (
                      <select
                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring focus:ring-primary/20 p-2 border"
                        value={String(formData[col.key] || '')}
                        onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                      >
                        <option value="">请选择</option>
                        {col.options?.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={col.type === 'date' ? 'date' : 'text'}
                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring focus:ring-primary/20 p-2 border"
                        value={String(formData[col.key] || '')}
                        onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 transition-colors shadow-sm flex items-center gap-2"
              >
                <CheckIcon className="w-4 h-4" />
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
