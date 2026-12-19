import { Project } from '../types';

export interface DistrictGeoInfo {
  name: string;
  division: string;
  lat: number;
  lng: number;
}

export type LocationPrecision = 'verified_site' | 'approximate_district' | 'corridor_estimate';

export interface ProjectLocationPoint {
  lat: number;
  lng: number;
  label?: string;
  isPrimary?: boolean;
}

export interface GeocodedProject extends Project {
  district: string;
  secondaryDistricts?: string[];
  isMultiLocation: boolean;
  locationPrecision: LocationPrecision;
  coordinates: {
    lat: number;
    lng: number;
  };
  corridorRoute?: [number, number][]; // Line coordinates for linear projects (highways/railways)
  markerInfo: MarkerColorInfo;
}

/**
 * Verified Master Data for all 55 Districts of Madhya Pradesh (Current Official Administrative Divisions)
 * Includes recently formed districts: Mauganj (53rd), Maihar (54th), Pandhurna (55th).
 */
export const MP_55_DISTRICTS: Record<string, DistrictGeoInfo> = {
  // Bhopal Division
  Bhopal: { name: 'Bhopal', division: 'Bhopal', lat: 23.2599, lng: 77.4126 },
  Raisen: { name: 'Raisen', division: 'Bhopal', lat: 23.3315, lng: 77.7819 },
  Rajgarh: { name: 'Rajgarh', division: 'Bhopal', lat: 24.0084, lng: 76.7275 },
  Sehore: { name: 'Sehore', division: 'Bhopal', lat: 23.2031, lng: 77.0844 },
  Vidisha: { name: 'Vidisha', division: 'Bhopal', lat: 23.5251, lng: 77.8081 },

  // Indore Division
  Alirajpur: { name: 'Alirajpur', division: 'Indore', lat: 22.3039, lng: 74.3547 },
  Barwani: { name: 'Barwani', division: 'Indore', lat: 22.0366, lng: 74.9034 },
  Burhanpur: { name: 'Burhanpur', division: 'Indore', lat: 21.3129, lng: 76.2289 },
  Dhar: { name: 'Dhar', division: 'Indore', lat: 22.5978, lng: 75.2974 },
  Indore: { name: 'Indore', division: 'Indore', lat: 22.7196, lng: 75.8577 },
  Jhabua: { name: 'Jhabua', division: 'Indore', lat: 22.7686, lng: 74.5939 },
  Khandwa: { name: 'Khandwa', division: 'Indore', lat: 21.8314, lng: 76.3498 },
  Khargone: { name: 'Khargone', division: 'Indore', lat: 21.8234, lng: 75.6186 },

  // Gwalior Division
  Ashoknagar: { name: 'Ashoknagar', division: 'Gwalior', lat: 24.5772, lng: 77.7289 },
  Datia: { name: 'Datia', division: 'Gwalior', lat: 25.6653, lng: 78.4608 },
  Guna: { name: 'Guna', division: 'Gwalior', lat: 24.6468, lng: 77.3117 },
  Gwalior: { name: 'Gwalior', division: 'Gwalior', lat: 26.2183, lng: 78.1828 },
  Shivpuri: { name: 'Shivpuri', division: 'Gwalior', lat: 25.4320, lng: 77.6537 },

  // Chambal Division
  Bhind: { name: 'Bhind', division: 'Chambal', lat: 26.5644, lng: 78.7845 },
  Morena: { name: 'Morena', division: 'Chambal', lat: 26.4947, lng: 77.9940 },
  Sheopur: { name: 'Sheopur', division: 'Chambal', lat: 25.6685, lng: 76.6974 },

  // Ujjain Division
  'Agar Malwa': { name: 'Agar Malwa', division: 'Ujjain', lat: 23.7142, lng: 76.0156 },
  Dewas: { name: 'Dewas', division: 'Ujjain', lat: 22.9676, lng: 76.0534 },
  Mandsaur: { name: 'Mandsaur', division: 'Ujjain', lat: 24.0722, lng: 75.0682 },
  Neemuch: { name: 'Neemuch', division: 'Ujjain', lat: 24.4682, lng: 74.8698 },
  Ratlam: { name: 'Ratlam', division: 'Ujjain', lat: 23.3315, lng: 75.0367 },
  Shajapur: { name: 'Shajapur', division: 'Ujjain', lat: 23.4283, lng: 76.2766 },
  Ujjain: { name: 'Ujjain', division: 'Ujjain', lat: 23.1765, lng: 75.7885 },

  // Narmadapuram Division
  Betul: { name: 'Betul', division: 'Narmadapuram', lat: 21.9027, lng: 77.9022 },
  Harda: { name: 'Harda', division: 'Narmadapuram', lat: 22.3395, lng: 77.0945 },
  Narmadapuram: { name: 'Narmadapuram', division: 'Narmadapuram', lat: 22.7519, lng: 77.7289 }, // Formerly Hoshangabad

  // Jabalpur Division
  Balaghat: { name: 'Balaghat', division: 'Jabalpur', lat: 21.8129, lng: 80.1838 },
  Chhindwara: { name: 'Chhindwara', division: 'Jabalpur', lat: 22.0574, lng: 78.9382 },
  Dindori: { name: 'Dindori', division: 'Jabalpur', lat: 22.9546, lng: 81.0805 },
  Jabalpur: { name: 'Jabalpur', division: 'Jabalpur', lat: 23.1815, lng: 79.9864 },
  Katni: { name: 'Katni', division: 'Jabalpur', lat: 23.8343, lng: 80.3957 },
  Mandla: { name: 'Mandla', division: 'Jabalpur', lat: 22.5982, lng: 80.3712 },
  Narsinghpur: { name: 'Narsinghpur', division: 'Jabalpur', lat: 22.9472, lng: 79.1932 },
  Pandhurna: { name: 'Pandhurna', division: 'Jabalpur', lat: 21.5986, lng: 78.5255 }, // 55th district formed Oct 2023
  Seoni: { name: 'Seoni', division: 'Jabalpur', lat: 22.0869, lng: 79.5435 },

  // Rewa Division
  Mauganj: { name: 'Mauganj', division: 'Rewa', lat: 24.6833, lng: 81.8667 }, // 53rd district formed Aug 2023
  Maihar: { name: 'Maihar', division: 'Rewa', lat: 24.2691, lng: 80.7583 },   // 54th district formed Oct 2023
  Rewa: { name: 'Rewa', division: 'Rewa', lat: 24.5362, lng: 81.3037 },
  Satna: { name: 'Satna', division: 'Rewa', lat: 24.6005, lng: 80.8322 },
  Sidhi: { name: 'Sidhi', division: 'Rewa', lat: 24.4026, lng: 81.8841 },
  Singrauli: { name: 'Singrauli', division: 'Rewa', lat: 24.1997, lng: 82.6645 },

  // Sagar Division
  Chhatarpur: { name: 'Chhatarpur', division: 'Sagar', lat: 24.9164, lng: 79.5816 },
  Damoh: { name: 'Damoh', division: 'Sagar', lat: 23.8323, lng: 79.4422 },
  Niwari: { name: 'Niwari', division: 'Sagar', lat: 25.3621, lng: 78.5833 },
  Panna: { name: 'Panna', division: 'Sagar', lat: 24.7208, lng: 80.1838 },
  Sagar: { name: 'Sagar', division: 'Sagar', lat: 23.8388, lng: 78.7378 },
  Tikamgarh: { name: 'Tikamgarh', division: 'Sagar', lat: 24.7437, lng: 78.8313 },

  // Shahdol Division
  Anuppur: { name: 'Anuppur', division: 'Shahdol', lat: 23.1028, lng: 81.6924 },
  Shahdol: { name: 'Shahdol', division: 'Shahdol', lat: 23.2923, lng: 81.3537 },
  Umaria: { name: 'Umaria', division: 'Shahdol', lat: 23.5245, lng: 80.8358 },
};

// Aliases for historical / alternate district names
export const DISTRICT_ALIASES: Record<string, string> = {
  hoshangabad: 'Narmadapuram',
  narmadapuram: 'Narmadapuram',
  'agar-malwa': 'Agar Malwa',
  'agar malwa': 'Agar Malwa',
};
/** Demo project configurations removed – real project coordinates must come from database */
export const DEMO_PROJECT_CONFIGS: Record<string, any> = {};

/**
 * Normalizes text to lookup a valid MP district from the 55 district master.
 * Returns null if location information cannot be matched to any MP district.
 */
export function matchDistrict(text: string): string | null {
  if (!text) return null;
  const cleaned = text.trim();

  // Direct match
  if (MP_55_DISTRICTS[cleaned]) {
    return cleaned;
  }

  // Alias match
  const lower = cleaned.toLowerCase();
  if (DISTRICT_ALIASES[lower] && MP_55_DISTRICTS[DISTRICT_ALIASES[lower]]) {
    return DISTRICT_ALIASES[lower];
  }

  // Check substrings in all 55 districts
  for (const districtName of Object.keys(MP_55_DISTRICTS)) {
    const reg = new RegExp(`\\b${districtName}\\b`, 'i');
    if (reg.test(cleaned)) {
      return districtName;
    }
  }

  return null;
}

export type GeoMarkerType = 'critical' | 'at-risk' | 'healthy';

export interface MarkerColorInfo {
  type: GeoMarkerType;
  fill: string;
  stroke: string;
  label: string;
  badgeClass: string;
}

/**
 * Determines marker styling based on project risk & health
 */
export function getProjectMarkerInfo(project: Project): MarkerColorInfo {
  if (project.riskScore >= 70 || project.riskLevel === 'Critical') {
    return {
      type: 'critical',
      fill: '#EF4444',
      stroke: '#991B1B',
      label: 'Critical Alert',
      badgeClass: 'badge-danger',
    };
  }

  if (project.riskScore >= 45 || project.riskLevel === 'High' || project.riskLevel === 'Medium' || project.status === 'At Risk') {
    return {
      type: 'at-risk',
      fill: '#F59E0B',
      stroke: '#92400E',
      label: 'At Risk',
      badgeClass: 'badge-warning',
    };
  }

  return {
    type: 'healthy',
    fill: '#2E8B57',
    stroke: '#14532D',
    label: 'Healthy / On Track',
    badgeClass: 'badge-success',
  };
}

export interface GeocodingResult {
  mapped: GeocodedProject[];
  unmapped: Project[];
}

/**
 * Processes the raw projects array and resolves coordinates WITHOUT fabricating
 * coordinates for projects that lack location information.
 */
export function resolveProjectsGeodata(projects: Project[]): GeocodingResult {
  const mapped: GeocodedProject[] = [];
  const unmapped: Project[] = [];

  // Track counts per district to apply a deterministic slight offset so pins in the same district don't overlap
  const districtMarkerCount: Record<string, number> = {};

  projects.forEach((proj) => {
    // Demo project check removed – real data should come from database
    // if (DEMO_PROJECT_CONFIGS[proj.id]) {
    //   const cfg = DEMO_PROJECT_CONFIGS[proj.id];
    //   mapped.push({
    //     ...proj,
    //     district: cfg.district,
    //     secondaryDistricts: cfg.secondaryDistricts,
    //     isMultiLocation: Boolean(cfg.secondaryDistricts && cfg.secondaryDistricts.length > 0),
    //     locationPrecision: cfg.precision,
    //     coordinates: {
    //       lat: cfg.lat,
    //       lng: cfg.lng,
    //     },
    //     corridorRoute: cfg.corridorRoute,
    //     markerInfo: getProjectMarkerInfo(proj),
    //   });
    //   return;
    // }

    // 2. Check if the project already carries explicit verified coordinates
    if (proj.coordinates && typeof proj.coordinates.lat === 'number' && typeof proj.coordinates.lng === 'number') {
      const matchedDist = proj.district ? matchDistrict(proj.district) : matchDistrict(proj.location);
      mapped.push({
        ...proj,
        district: matchedDist || 'Madhya Pradesh',
        isMultiLocation: false,
        locationPrecision: 'verified_site',
        coordinates: {
          lat: proj.coordinates.lat,
          lng: proj.coordinates.lng,
        },
        markerInfo: getProjectMarkerInfo(proj),
      });
      return;
    }

    // 3. Try to resolve district from project.district or project.location
    const resolvedDistrict = (proj.district && matchDistrict(proj.district)) || matchDistrict(proj.location);

    if (resolvedDistrict && MP_55_DISTRICTS[resolvedDistrict]) {
      const baseCoords = MP_55_DISTRICTS[resolvedDistrict];
      districtMarkerCount[resolvedDistrict] = (districtMarkerCount[resolvedDistrict] || 0) + 1;
      const count = districtMarkerCount[resolvedDistrict];

      // Small radial micro-offset if multiple projects exist in the same district
      const angle = (count * 1.25) * Math.PI;
      const radius = 0.012 * count;
      const offsetLat = Math.sin(angle) * radius;
      const offsetLng = Math.cos(angle) * radius;

      mapped.push({
        ...proj,
        district: resolvedDistrict,
        isMultiLocation: false,
        locationPrecision: 'approximate_district',
        coordinates: {
          lat: Number((baseCoords.lat + offsetLat).toFixed(5)),
          lng: Number((baseCoords.lng + offsetLng).toFixed(5)),
        },
        markerInfo: getProjectMarkerInfo(proj),
      });
      return;
    }

    // 4. If no location information or unrecognized district, DO NOT INVENT COORDINATES.
    unmapped.push(proj);
  });

  return { mapped, unmapped };
}

export interface DistrictSummary {
  district: string;
  division: string;
  totalProjects: number;
  avgCompletion: number;
  totalBudget: number;
  totalExpenditure: number;
  criticalCount: number;
  atRiskCount: number;
  healthyCount: number;
  avgRiskScore: number;
  lat: number;
  lng: number;
  projects: GeocodedProject[];
}

/**
 * Aggregates projects by district across the 55 MP districts
 */
export function calculateDistrictAnalytics(mappedProjects: GeocodedProject[]): DistrictSummary[] {
  const map: Record<string, {
    district: string;
    division: string;
    projects: GeocodedProject[];
  }> = {};

  mappedProjects.forEach((proj) => {
    const dName = proj.district;
    if (!map[dName]) {
      const distInfo = MP_55_DISTRICTS[dName] || { name: dName, division: 'Madhya Pradesh', lat: 23.47, lng: 77.94 };
      map[dName] = {
        district: dName,
        division: distInfo.division,
        projects: [],
      };
    }
    map[dName].projects.push(proj);
  });

  return Object.values(map).map((group) => {
    const totalProjects = group.projects.length;
    const totalBudget = group.projects.reduce((acc, p) => acc + p.budget, 0);
    const totalExpenditure = group.projects.reduce((acc, p) => acc + p.expenditure, 0);
    const avgCompletion = Math.round(
      group.projects.reduce((acc, p) => acc + p.progress, 0) / (totalProjects || 1)
    );
    const avgRiskScore = Math.round(
      group.projects.reduce((acc, p) => acc + p.riskScore, 0) / (totalProjects || 1)
    );

    const criticalCount = group.projects.filter(
      (p) => p.markerInfo.type === 'critical'
    ).length;
    const atRiskCount = group.projects.filter(
      (p) => p.markerInfo.type === 'at-risk'
    ).length;
    const healthyCount = totalProjects - criticalCount - atRiskCount;

    const districtGeo = MP_55_DISTRICTS[group.district] || { lat: 23.4733, lng: 77.9479 };

    return {
      district: group.district,
      division: group.division,
      totalProjects,
      avgCompletion,
      totalBudget,
      totalExpenditure,
      criticalCount,
      atRiskCount,
      healthyCount,
      avgRiskScore,
      lat: districtGeo.lat,
      lng: districtGeo.lng,
      projects: group.projects,
    };
  }).sort((a, b) => b.totalProjects - a.totalProjects || b.totalBudget - a.totalBudget);
}
