import React, { useEffect, useRef } from 'react';
import { useDocumentStore } from '../../store/documentStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const DocumentLibrary: React.FC = () => {
  const { documents, isLoading, isUploading, fetchDocuments, uploadDocument, deleteDocument } = useDocumentStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadDocument(e.target.files[0]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
        <div className="h-20 w-20 border-t-4 border-l-4 border-blue-600 rounded-full animate-spin"></div>
        <p className="mt-6 text-gray-500 font-black tracking-widest uppercase text-xs">Accessing Knowledge Vault...</p>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto animate-fade-in no-scrollbar">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
            Knowledge <span className="premium-gradient-text">Library</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-lg font-medium">
            Synchronize documents to ground your neural agents in local context.
          </p>
        </div>
        <div>
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            accept=".pdf,.docx,.txt,.md"
          />
          <Button 
            size="lg"
            className="shadow-xl shadow-blue-500/20 hover:scale-105 transition-transform"
            onClick={() => fileInputRef.current?.click()} 
            isLoading={isUploading}
          >
            {isUploading ? 'Ingesting...' : 'Ingest Document'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {documents.map((doc) => (
          <div key={doc.id} className="glass-card p-6 flex items-center justify-between border-none shadow-sm group hover:translate-x-1 transition-all">
            <div className="flex items-center gap-6">
              <div className="h-14 w-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm border border-gray-100">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h4 className="text-lg font-black text-gray-900 group-hover:text-blue-600 transition-colors">{doc.title}</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                  {doc.file_type} • {(doc.file_size / 1024).toFixed(1)} KB • 
                  <span className={`ml-2 ${doc.processed ? 'text-green-500' : 'text-amber-500 animate-pulse'}`}>
                    {doc.processed ? 'Neural Index Complete' : 'Indexing in progress...'}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" size="sm" onClick={() => deleteDocument(doc.id)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all font-bold uppercase tracking-widest text-[10px]">
                Purge
              </Button>
            </div>
          </div>
        ))}
        
        {documents.length === 0 && (
          <div className="glass-card border-dashed border-2 border-gray-200 p-20 text-center flex flex-col items-center animate-fade-in shadow-none">
            <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-6">
               <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V19a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
               </svg>
            </div>
            <p className="text-xl font-black text-gray-900 mb-2">Vault Empty</p>
            <p className="text-gray-400 font-medium max-w-sm">No knowledge sharded yet. Ingest your first document to begin grounding.</p>
          </div>
        )}
      </div>
    </div>
  );
};
