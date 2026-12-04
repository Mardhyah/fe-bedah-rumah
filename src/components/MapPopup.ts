import { ProgramItem } from "./MapComponent";

// Template popup marker rumah
export const createPopupContent = (item: ProgramItem) => {
  let badgeBg = "#dbeafe";
  let badgeColor = "#1e40af";
  let progressSesudah = "Verifikasi";

  if (item.status === "Pengerjaan") {
    badgeBg = "#ffedd5";
    badgeColor = "#9a3412";
    progressSesudah = "Fisik 50%";
  } else if (item.status === "Rumah Terbangun") {
    badgeBg = "#fce7f3";
    badgeColor = "#9d174d";
    progressSesudah = "Fisik 100%";
  } else if (item.status === "Dibayarkan") {
    badgeBg = "#d1fae5";
    badgeColor = "#065f46";
    progressSesudah = "Cair 100%";
  }

  const fotoSebelum =
    "https://multimedia.beritajakarta.id/photo/2014_508c75c8507a2ae5223dfd2faeb98122/ae0b70504135af1a278e52a389ec2ff2.jpg";
  const fotoSesudah =
    "https://baznasbazisdki.id/assets/img/article/blobid1727065573228.jpg";

  return `
    <div style="font-family: inherit; width: 100%; color: #1e293b;">
      <div style="background: #f8fafc; padding: 10px 14px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 10.5px; font-weight: 700; background: ${badgeBg}; color: ${badgeColor}; padding: 3px 8px; border-radius: 6px;">
          ${item.status}
        </span>
        <span style="font-size: 10.5px; font-weight: 700; color: #64748b; font-family: monospace; letter-spacing: 0.5px;">
          #${item.id}
        </span>
      </div>

      <div style="padding: 12px 14px;">
        <h4 style="margin: 0 0 4px 0; font-size: 13.5px; font-weight: 700; color: #0f172a; line-height: 1.3;">
          ${item.nama}
        </h4>

        <p style="margin: 0 0 10px 0; font-size: 11px; color: #475569; display: flex; align-items: flex-start; gap: 4px; line-height: 1.4;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2B5748" stroke-width="2.5" style="flex-shrink:0; margin-top:2px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${item.alamat}, ${item.wilayah}</span>
        </p>

        <div style="margin-bottom: 10px;">
          <div style="font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 5px; letter-spacing: 0.5px;">
            Dokumentasi Fisik Rumah
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            <div style="position: relative; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; background: #f1f5f9; height: 72px;">
              <img src="${fotoSebelum}" alt="Sebelum" style="width: 100%; height: 100%; object-fit: cover;" />
              <span style="position: absolute; bottom: 3px; left: 3px; background: rgba(15,23,42,0.75); color: #fff; font-size: 8.5px; font-weight: 700; padding: 1.5px 5px; border-radius: 3px; backdrop-filter: blur(2px);">
                0% Sebelum
              </span>
            </div>
            <div style="position: relative; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0; background: #f1f5f9; height: 72px;">
              <img src="${fotoSesudah}" alt="Sesudah" style="width: 100%; height: 100%; object-fit: cover;" />
              <span style="position: absolute; bottom: 3px; left: 3px; background: rgba(43,87,72,0.85); color: #fff; font-size: 8.5px; font-weight: 700; padding: 1.5px 5px; border-radius: 3px; backdrop-filter: blur(2px);">
                ${progressSesudah}
              </span>
            </div>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 9px; color: #64748b; font-weight: 600;">Nilai Bantuan BAZNAS</div>
            <div style="font-size: 12.5px; font-weight: 800; color: #2B5748;">Rp ${item.biaya.toLocaleString("id-ID")}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 9px; color: #64748b; font-weight: 600;">Tahun Anggaran</div>
            <div style="font-size: 11px; font-weight: 700; color: #0f172a;">2026</div>
          </div>
        </div>

        <button onclick="window.dispatchEvent(new CustomEvent('openDetailModal', { detail: '${item.id}' }))" style="width: 100%; background: #2B5748; color: white; border: none; border-radius: 6px; padding: 7px 10px; font-size: 11px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
          <span>Lihat Berita Acara & Rincian</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </div>
  `;
};
