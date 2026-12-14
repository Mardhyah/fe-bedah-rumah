"use client";

import { Building2 } from "lucide-react";

export default function VendorPage() {
  return (
    <div className="flex-1 p-4 overflow-y-auto">
      <div className="h-full min-h-[420px] bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center justify-center text-center p-8">
        <div className="w-12 h-12 rounded-xl bg-[#9CB080]/20 text-[#2B5748] flex items-center justify-center mb-3">
          <Building2 className="w-6 h-6" />
        </div>
        <h2 className="text-sm font-bold text-[#273338]">Profil &amp; Legalitas Vendor Pelaksana</h2>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Modul company profile, data PIC, dokumen legalitas, serta verifikasi vendor oleh Super Admin akan dibangun pada Fase 5.
        </p>
      </div>
    </div>
  );
}
