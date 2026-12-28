/** Identité officielle de l'éditeur. Seul endroit où la modifier : le footer, les pages légales et le SEO la reprennent. */
export interface CompanyInfo {
  brandName: string;
  domain: string;
  legalName: string;
  acronym: string;
  legalForm: string;
  capital: string;
  creationDate: string;
  country: string;
  city: string;
  address: string;
  rccm: string;
  idNat: string;
  taxId: string;
  taxOffice: string;
  notarialAct: string;
  director: string;
  directorTitle: string;
  businessScope: string;
  email: string;
  phone: string;
  hostingProvider: string;
  /** Représentant dans l'Union européenne (RGPD, article 27). */
  euRepresentative: { name: string; address: string };
  copyrightYear: number;
}

export const COMPANY_INFO: CompanyInfo = {
  brandName: 'KALKULO',
  domain: 'https://monkalkulo.com',
  legalName: 'ZUUKA INVESTMENT GROUP SASU',
  acronym: 'ZINVEST GROUP SASU',
  legalForm: "Société par Actions Simplifiée Unipersonnelle (SASU) régie par l'Acte Uniforme de l'OHADA",
  capital: '4 000 000 CDF (2 000 USD)',
  creationDate: '28 septembre 2022 (Immatriculation RCCM le 06 octobre 2022)',
  country: 'République Démocratique du Congo (RDC)',
  city: 'Kinshasa',
  address: '3A, Avenue Transversal, Commune de Ngaliema, Ville de Kinshasa, République Démocratique du Congo',
  rccm: 'CD/KNG/RCCM/22-B-02836',
  idNat: '01-M6901-N15635W',
  taxId: 'A2336872P',
  taxOffice: "Centre d'Impôts Synthétiques de Ngaliema (DGI)",
  notarialAct: 'N° 22/KNG/IM/092594 (Office Notarial du GUCE Kinshasa/Gombe)',
  director: 'Trésor LUGAMBA RUGENGE',
  directorTitle: 'Président & Directeur de la publication',
  businessScope:
    'Conception et vente de solutions numériques et technologiques, conseils, études, investissement et services digitaux',
  email: 'contact@monkalkulo.com',
  phone: '+243 999 178 605',
  hostingProvider: 'Hostinger International Ltd. (61 Lordou Vironos Street, 6023 Larnaca, Chypre)',
  euRepresentative: { name: 'Gloire MUSIMWA BALOLAGE', address: 'Markgravelei 142, 2018 Anvers, Belgique' },
  // Année du build : chaque mise en ligne l'actualise.
  copyrightYear: new Date().getFullYear(),
};

const phoneDigits = COMPANY_INFO.phone.replace(/\D/g, '');

export const COMPANY_LINKS = {
  phone: `tel:+${phoneDigits}`,
  whatsapp: `https://wa.me/${phoneDigits}`,
  mail: (subject: string, body = '') =>
    `mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(subject)}${body && `&body=${encodeURIComponent(body)}`}`,
};
