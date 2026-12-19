import React, { useState, useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  MapPin,
  Layers,
  Search,
  RotateCcw,
  Maximize2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Building2,
  Info,
  SlidersHorizontal,
  Route,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { Project, ProjectCategory, RiskLevel, ProjectStatus } from '../types';
import {
  resolveProjectsGeodata,
  calculateDistrictAnalytics,
  GeocodedProject,
  DistrictSummary,
  MP_55_DISTRICTS,
  LocationPrecision,
} from '../utils/geoData';
import RiskBadge from '../components/RiskBadge';
import ProgressBar from '../components/ProgressBar';

interface GeoIntelligenceProps {
  projects: Project[];
  onViewProject: (id: string) => void;
}

const MP_CENTER: [number, number] = [23.4733, 77.9479]; // Centroid of Madhya Pradesh
const DEFAULT_ZOOM = 7;

const GeoIntelligence: React.FC<GeoIntelligenceProps> = ({ projects, onViewProject }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const corridorsLayerRef = useRef<L.LayerGroup | null>(null);

  // View & Filter States
  const [activeTab, setActiveTab] = useState<'map' | 'districts' | 'unmapped'>('map');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [tileProvider, setTileProvider] = useState<'osm' | 'carto'>('osm');
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Resolve geodata strictly without inventing coordinates
  const { mapped: allMappedProjects, unmapped: unmappedProjects } = useMemo(() => {
    return resolveProjectsGeodata(projects);
  }, [projects]);

  // Unique lists for dropdowns
  const availableDistricts = useMemo(() => {
    const set = new Set(allMappedProjects.map((p) => p.district));
    return Array.from(set).sort();
  }, [allMappedProjects]);

  const availableCategories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return Array.from(set).sort();
  }, [projects]);

  // Filtered mapped projects
  const filteredMappedProjects = useMemo(() => {
    return allMappedProjects.filter((p) => {
      const matchDistrict =
        districtFilter === 'All' ||
        p.district === districtFilter ||
        Boolean(p.secondaryDistricts?.includes(districtFilter));

      const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;

      const matchRisk =
        riskFilter === 'All'
          ? true
          : riskFilter === 'Critical'
          ? p.markerInfo.type === 'critical'
          : riskFilter === 'At Risk'
          ? p.markerInfo.type === 'at-risk'
          : p.markerInfo.type === 'healthy';

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        p.name.toLowerCase().includes(q) ||
        p.projectId.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.contractorName.toLowerCase().includes(q);

      return matchDistrict && matchCategory && matchStatus && matchRisk && matchSearch;
    });
  }, [allMappedProjects, districtFilter, categoryFilter, statusFilter, riskFilter, searchQuery]);

  // Selected project resolution
  const selectedProject = useMemo(() => {
    if (selectedProjectId) {
      const found = allMappedProjects.find((p) => p.id === selectedProjectId);
      if (found) return found;
    }
    return filteredMappedProjects[0] || allMappedProjects[0] || null;
  }, [selectedProjectId, allMappedProjects, filteredMappedProjects]);

  // District analytics
  const districtAnalytics = useMemo(() => {
    return calculateDistrictAnalytics(allMappedProjects);
  }, [allMappedProjects]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    try {
      const map = L.map(mapContainerRef.current, {
        center: MP_CENTER,
        zoom: DEFAULT_ZOOM,
        minZoom: 6,
        maxZoom: 17,
        zoomControl: false,
        attributionControl: true,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // OpenStreetMap Standard Tiles vs Clean CartoDB Tiles
      const tileUrl =
        tileProvider === 'osm'
          ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

      const tileAttr =
        tileProvider === 'osm'
          ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          : '&copy; OpenStreetMap contributors &copy; CARTO';

      L.tileLayer(tileUrl, {
        attribution: tileAttr,
        maxZoom: 19,
      }).addTo(map);

      // Layer groups for markers & linear corridors
      const corridorsLayer = L.layerGroup().addTo(map);
      const markersLayer = L.layerGroup().addTo(map);

      corridorsLayerRef.current = corridorsLayer;
      markersLayerRef.current = markersLayer;
      mapInstanceRef.current = map;

      setMapLoaded(true);
      setMapError(null);
    } catch (err: unknown) {
      console.error('Leaflet initialization error:', err);
      setMapError('Failed to initialize Leaflet GIS engine.');
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [tileProvider]);

  // Sync Markers and Corridor Polylines
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    const corridorsLayer = corridorsLayerRef.current;
    if (!map || !markersLayer || !corridorsLayer) return;

    markersLayer.clearLayers();
    corridorsLayer.clearLayers();

    filteredMappedProjects.forEach((proj) => {
      const isSelected = selectedProject?.id === proj.id;
      const { fill, type } = proj.markerInfo;

      // Draw linear corridor route if project is multi-location
      if (proj.corridorRoute && proj.corridorRoute.length > 1) {
        const polyline = L.polyline(proj.corridorRoute, {
          color: fill,
          weight: isSelected ? 4 : 2.5,
          opacity: isSelected ? 0.9 : 0.45,
          dashArray: '6, 6',
        });
        polyline.bindTooltip(
          `<strong>${proj.name}</strong><br/>Multi-district corridor: ${proj.district} &rarr; ${proj.secondaryDistricts?.join(', ')}`,
          { sticky: true }
        );
        corridorsLayer.addLayer(polyline);
      }

      // Marker Icon (Pulse ring on critical alerts)
      const markerHtml = `
        <div class="geo-pin-anchor ${isSelected ? 'is-selected' : ''}" style="
          position: relative;
          width: ${isSelected ? '36px' : '28px'};
          height: ${isSelected ? '36px' : '28px'};
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        ">
          ${
            type === 'critical'
              ? `<div style="
                  position: absolute;
                  width: 100%;
                  height: 100%;
                  border-radius: 50%;
                  background: rgba(239, 68, 68, 0.4);
                  animation: geoPulse 1.8s infinite ease-out;
                "></div>`
              : ''
          }
          <div style="
            width: ${isSelected ? '26px' : '20px'};
            height: ${isSelected ? '26px' : '20px'};
            border-radius: 50%;
            background: ${fill};
            border: 2px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.28);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 10px;
            font-weight: 800;
          ">
            ${proj.progress}%
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-leaflet-marker',
        iconSize: [isSelected ? 36 : 28, isSelected ? 36 : 28],
        iconAnchor: [isSelected ? 18 : 14, isSelected ? 18 : 14],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([proj.coordinates.lat, proj.coordinates.lng], {
        icon: customIcon,
        title: proj.name,
      });

      // Hover Tooltip
      marker.bindTooltip(
        `<strong>${proj.name}</strong><br/>District: ${proj.district} | ${proj.progress}% Done`,
        { direction: 'top', offset: [0, -12] }
      );

      // Click Popup
      const precisionLabel =
        proj.locationPrecision === 'verified_site'
          ? 'Verified Site Anchor'
          : proj.locationPrecision === 'corridor_estimate'
          ? 'Corridor Route Estimate'
          : 'Approximate District Anchor';

      const popupHtml = `
        <div style="font-family: inherit; font-size: 12px; min-width: 220px;">
          <div style="font-size: 13.5px; font-weight: 700; color: #26352C; margin-bottom: 2px;">
            ${proj.name}
          </div>
          <div style="font-size: 11px; color: #6B7B72; margin-bottom: 8px;">
            ${proj.projectId} &bull; ${proj.district}
          </div>
          <div style="display: inline-block; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px; background: #F7F9F7; border: 1px solid #E5E9E5; margin-bottom: 8px;">
            ${precisionLabel}
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
            <span style="color: #6B7B72;">Budget:</span>
            <strong>₹${proj.budget} Cr</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
            <span style="color: #6B7B72;">Completion:</span>
            <strong style="color: #2E8B57;">${proj.progress}%</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: #6B7B72;">AI Risk Score:</span>
            <strong style="color: ${fill};">${proj.riskScore}/100</strong>
          </div>
          <div style="padding-top: 6px; border-top: 1px solid #E5E9E5; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 10.5px; font-weight: 700; color: ${fill}; text-transform: uppercase;">
              ${proj.status}
            </span>
            <span style="font-size: 10.5px; color: #3B82F6; font-weight: 600;">
              Click marker for dossier &rarr;
            </span>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { className: 'geo-leaflet-popup' });

      marker.on('click', () => {
        setSelectedProjectId(proj.id);
      });

      markersLayer.addLayer(marker);
    });
  }, [filteredMappedProjects, selectedProject]);

  // Fit all mapped projects into view
  const handleFitAllProjects = () => {
    const map = mapInstanceRef.current;
    if (!map || filteredMappedProjects.length === 0) return;

    const bounds = L.latLngBounds(
      filteredMappedProjects.map((p) => [p.coordinates.lat, p.coordinates.lng])
    );
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
  };

  // Center map on specific project
  const handleFocusProject = (proj: GeocodedProject) => {
    setSelectedProjectId(proj.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([proj.coordinates.lat, proj.coordinates.lng], 11, {
        duration: 1,
      });
    }
  };

  // Zoom to District
  const handleZoomToDistrict = (districtName: string) => {
    setDistrictFilter(districtName);
    const dist = MP_55_DISTRICTS[districtName];
    if (dist && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([dist.lat, dist.lng], 10, { duration: 1 });
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setDistrictFilter('All');
    setCategoryFilter('All');
    setRiskFilter('All');
    setStatusFilter('All');
    setSearchQuery('');
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(MP_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
    }
  };

  // Aggregated totals for top metrics
  const totalAllocatedBudget = projects.reduce((acc, p) => acc + p.budget, 0);
  const totalMappedBudget = filteredMappedProjects.reduce((acc, p) => acc + p.budget, 0);
  const criticalCount = filteredMappedProjects.filter((p) => p.markerInfo.type === 'critical').length;
  const atRiskCount = filteredMappedProjects.filter((p) => p.markerInfo.type === 'at-risk').length;
  const healthyCount = filteredMappedProjects.filter((p) => p.markerInfo.type === 'healthy').length;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Compass size={22} color="var(--primary-green)" />
              <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', letterSpacing: '-0.5px', margin: 0 }}>
                Geo-Intelligence &amp; Spatial Risk Intelligence
              </h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, margin: 0 }}>
              Interactive Madhya Pradesh GIS monitoring across 55 districts, telemetry anchors, and project delay mapping.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn btn-sm ${activeTab === 'map' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('map')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <MapPin size={14} />
              Spatial GIS View
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'districts' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('districts')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Building2 size={14} />
              55-District Analytics
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'unmapped' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('unmapped')}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <HelpCircle size={14} />
              Unmapped Queue ({unmappedProjects.length})
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 14,
          marginBottom: 16,
        }}
      >
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Mapped Infrastructure
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-dark)', marginTop: 2 }}>
            {filteredMappedProjects.length}{' '}
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
              of {projects.length}
            </span>
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '3px solid var(--primary-green)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary-green)', textTransform: 'uppercase' }}>
            Healthy / On Track
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary-green)', marginTop: 2 }}>
            {healthyCount}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '3px solid #F59E0B' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#92400E', textTransform: 'uppercase' }}>
            At Risk (Amber)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#F59E0B', marginTop: 2 }}>
            {atRiskCount}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '3px solid var(--red-accent)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--red-accent)', textTransform: 'uppercase' }}>
            Critical Hazards (Red)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--red-accent)', marginTop: 2 }}>
            {criticalCount}
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Monitored Spatial Budget
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#3B82F6', marginTop: 2 }}>
            ₹{totalMappedBudget.toLocaleString('en-IN')} Cr
          </div>
        </div>
      </div>

      {/* Multi-Criteria Filter Bar */}
      <div
        className="card mb-16"
        style={{
          padding: '12px 18px',
          marginBottom: 16,
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 30, height: 36, fontSize: 12.5 }}
            placeholder="Search project, contractor, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* District Filter (55 Districts) */}
        <select
          className="form-input form-select"
          style={{ width: 170, height: 36, fontSize: 12.5 }}
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
        >
          <option value="All">All Districts ({availableDistricts.length} mapped)</option>
          {availableDistricts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          className="form-input form-select"
          style={{ width: 150, height: 36, fontSize: 12.5 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {availableCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Risk Level Filter */}
        <select
          className="form-input form-select"
          style={{ width: 140, height: 36, fontSize: 12.5 }}
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
        >
          <option value="All">All Severities</option>
          <option value="Critical">Red (Critical)</option>
          <option value="At Risk">Amber (At Risk)</option>
          <option value="Healthy">Green (Healthy)</option>
        </select>

        {/* Status Filter */}
        <select
          className="form-input form-select"
          style={{ width: 140, height: 36, fontSize: 12.5 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="On Track">On Track</option>
          <option value="At Risk">At Risk</option>
          <option value="Delayed">Delayed</option>
          <option value="Completed">Completed</option>
        </select>

        {/* Reset button */}
        {(districtFilter !== 'All' || categoryFilter !== 'All' || riskFilter !== 'All' || statusFilter !== 'All' || searchQuery !== '') && (
          <button
            className="btn btn-sm btn-secondary"
            onClick={handleResetFilters}
            style={{ display: 'flex', alignItems: 'center', gap: 4, height: 36 }}
            title="Clear filters"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>

      {/* VIEW TAB 1: SPATIAL MAP VIEW */}
      {activeTab === 'map' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 340px',
            gap: 16,
            alignItems: 'start',
          }}
          className="geo-main-grid"
        >
          {/* Map Container Column */}
          <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div
              className="card-header"
              style={{
                padding: '12px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'white',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>
                  Interactive Madhya Pradesh Infrastructure Map
                </span>
                <span className="badge badge-success" style={{ fontSize: 10.5 }}>
                  OpenStreetMap Integration
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {/* Tile switch */}
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => setTileProvider(tileProvider === 'osm' ? 'carto' : 'osm')}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  title="Switch Map Tiles"
                >
                  <Layers size={13} style={{ marginRight: 4 }} />
                  {tileProvider === 'osm' ? 'Clean Positron' : 'OpenStreetMap'}
                </button>

                <button
                  className="btn btn-sm btn-secondary"
                  onClick={handleFitAllProjects}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                  title="Fit All Mapped Projects into View"
                >
                  <Maximize2 size={13} style={{ marginRight: 4 }} />
                  Fit Mapped
                </button>
              </div>
            </div>

            {/* Map Canvas */}
            <div style={{ position: 'relative', height: 570, width: '100%' }}>
              <div ref={mapContainerRef} style={{ height: '100%', width: '100%', zIndex: 1 }} />

              {/* Loading State */}
              {!mapLoaded && !mapError && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,255,255,0.9)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10,
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      border: '3px solid var(--border-grey)',
                      borderTopColor: 'var(--primary-green)',
                      animation: 'spin 1s linear infinite',
                    }}
                  />
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 12, fontWeight: 600 }}>
                    Initializing OpenStreetMap GIS canvas…
                  </span>
                </div>
              )}

              {/* Error State */}
              {mapError && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,255,255,0.92)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10,
                    padding: 24,
                    textAlign: 'center',
                  }}
                >
                  <AlertTriangle size={32} color="var(--red-accent)" style={{ marginBottom: 8 }} />
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-dark)' }}>{mapError}</div>
                  <button className="btn btn-sm btn-primary" onClick={() => window.location.reload()} style={{ marginTop: 12 }}>
                    Reload Map Interface
                  </button>
                </div>
              )}

              {/* Map Legend */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 14,
                  left: 14,
                  background: 'rgba(255, 255, 255, 0.94)',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid var(--border-grey)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  boxShadow: 'var(--shadow-sm)',
                  zIndex: 400,
                  fontSize: 11,
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#2E8B57' }} />
                  <span style={{ color: 'var(--text-dark)', fontWeight: 600 }}>Healthy</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B' }} />
                  <span style={{ color: 'var(--text-dark)', fontWeight: 600 }}>At Risk</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
                  <span style={{ color: 'var(--text-dark)', fontWeight: 600 }}>Critical Hazard</span>
                </div>
              </div>
            </div>
          </div>

          {/* Location Details Side Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedProject ? (
              <div className="card" style={{ borderColor: selectedProject.markerInfo.fill, borderTopWidth: 4 }}>
                <div className="card-header" style={{ padding: '14px 16px' }}>
                  <div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Spatial Project Dossier
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-dark)', marginTop: 2 }}>
                      {selectedProject.name}
                    </div>
                  </div>
                  <RiskBadge level={selectedProject.riskLevel} />
                </div>

                <div className="card-body" style={{ padding: '16px' }}>
                  {/* District & Location */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                    <MapPin size={14} color="var(--primary-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <span>District: </span>
                      <strong style={{ color: 'var(--text-dark)' }}>{selectedProject.district}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{selectedProject.location}</div>
                    </div>
                  </div>

                  {/* Location Precision Badge */}
                  <div style={{ marginBottom: 12 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 4,
                        background: selectedProject.locationPrecision === 'verified_site' ? 'var(--light-green)' : 'var(--light-grey)',
                        color: selectedProject.locationPrecision === 'verified_site' ? 'var(--primary-green)' : 'var(--text-secondary)',
                        border: '1px solid var(--border-grey)',
                      }}
                    >
                      {selectedProject.locationPrecision === 'verified_site' ? (
                        <>&#10003; Verified GPS Site</>
                      ) : selectedProject.locationPrecision === 'corridor_estimate' ? (
                        <>
                          <Route size={11} /> Multi-District Linear Corridor
                        </>
                      ) : (
                        <>Approximate District Anchor</>
                      )}
                    </span>
                  </div>

                  {/* Multi-Location Notice */}
                  {selectedProject.isMultiLocation && selectedProject.secondaryDistricts && (
                    <div
                      style={{
                        fontSize: 11,
                        background: 'var(--light-blue)',
                        border: '1px solid #b8d8f5',
                        borderRadius: 'var(--radius-sm)',
                        padding: '6px 10px',
                        marginBottom: 12,
                        color: '#1e40af',
                      }}
                    >
                      <strong>Spans Multiple Districts:</strong> {selectedProject.district}, {selectedProject.secondaryDistricts.join(', ')}
                    </div>
                  )}

                  {/* Primary Stats Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                      marginBottom: 14,
                      background: 'var(--light-grey)',
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Project ID</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dark)' }}>
                        {selectedProject.projectId}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Category</div>
                      <span className="badge badge-grey" style={{ fontSize: 10.5 }}>
                        {selectedProject.category}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Approved Budget</div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--primary-green)' }}>
                        ₹{selectedProject.budget} Cr
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Expenditure</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>
                        ₹{selectedProject.expenditure} Cr
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Completion</span>
                      <strong style={{ color: 'var(--primary-green)' }}>{selectedProject.progress}%</strong>
                    </div>
                    <ProgressBar value={selectedProject.progress} />
                  </div>

                  {/* Risk & Delay Box */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background:
                        selectedProject.markerInfo.type === 'critical'
                          ? 'var(--soft-red)'
                          : selectedProject.markerInfo.type === 'at-risk'
                          ? 'var(--pale-yellow)'
                          : 'var(--light-green)',
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', color: selectedProject.markerInfo.fill }}>
                        AI Risk Score
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: selectedProject.markerInfo.fill }}>
                        {selectedProject.riskScore} / 100
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                        Predicted Delay
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: selectedProject.predictedDelay > 0 ? 'var(--red-accent)' : 'var(--primary-green)' }}>
                        {selectedProject.predictedDelay > 0 ? `+${selectedProject.predictedDelay} Days` : '0 Days (On Target)'}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      className={`badge ${
                        selectedProject.status === 'On Track' || selectedProject.status === 'Completed'
                          ? 'badge-success'
                          : selectedProject.status === 'At Risk'
                          ? 'badge-warning'
                          : 'badge-danger'
                      }`}
                    >
                      {selectedProject.status}
                    </span>

                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => onViewProject(selectedProject.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      View Full Dossier
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card card-body" style={{ padding: 24, textAlign: 'center' }}>
                <MapPin size={24} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Click any project pin on the map to inspect location telemetry.
                </p>
              </div>
            )}

            {/* Quick District Navigation Cards */}
            <div className="card">
              <div className="card-header" style={{ padding: '10px 14px' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dark)' }}>
                  Quick District Focus
                </span>
                <span className="badge badge-grey" style={{ fontSize: 10 }}>Zoom</span>
              </div>
              <div style={{ padding: '10px 14px', maxHeight: 180, overflowY: 'auto' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {districtAnalytics.slice(0, 12).map((d) => (
                    <button
                      key={d.district}
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleZoomToDistrict(d.district)}
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        background: districtFilter === d.district ? 'var(--light-green)' : 'var(--light-grey)',
                        borderColor: districtFilter === d.district ? 'var(--primary-green)' : 'var(--border-grey)',
                        color: districtFilter === d.district ? 'var(--primary-green)' : 'var(--text-dark)',
                      }}
                    >
                      {d.district} ({d.totalProjects})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW TAB 2: DISTRICT ANALYTICS MATRIX */}
      {activeTab === 'districts' && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">District-wise Infrastructure Performance Matrix</div>
              <div className="card-subtitle">
                Comprehensive aggregation of capital outlay, completion rates, and hazard scores across Madhya Pradesh
              </div>
            </div>
            <span className="badge badge-success">{districtAnalytics.length} Districts with Active Capital</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>District Name</th>
                  <th>Administrative Division</th>
                  <th>Active Projects</th>
                  <th>Average Completion</th>
                  <th>Sanctioned Budget</th>
                  <th>Critical Alerts</th>
                  <th>Average Risk</th>
                  <th>Spatial Action</th>
                </tr>
              </thead>
              <tbody>
                {districtAnalytics.map((dist) => (
                  <tr key={dist.district}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={14} color="var(--primary-green)" />
                        <span className="font-semibold" style={{ fontSize: 13 }}>{dist.district}</span>
                      </div>
                    </td>
                    <td className="text-muted text-sm">{dist.division} Division</td>
                    <td>
                      <span className="badge badge-grey">
                        {dist.totalProjects} project{dist.totalProjects > 1 ? 's' : ''}
                      </span>
                    </td>
                    <td style={{ minWidth: 120 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1 }}>
                          <ProgressBar value={dist.avgCompletion} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700 }}>{dist.avgCompletion}%</span>
                      </div>
                    </td>
                    <td className="font-semibold">₹{dist.totalBudget.toLocaleString('en-IN')} Cr</td>
                    <td>
                      {dist.criticalCount > 0 ? (
                        <span className="badge badge-danger">{dist.criticalCount} Critical</span>
                      ) : (
                        <span className="badge badge-success">0 Critical</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          dist.avgRiskScore >= 70
                            ? 'badge-danger'
                            : dist.avgRiskScore >= 45
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {dist.avgRiskScore} / 100
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => {
                          setActiveTab('map');
                          handleZoomToDistrict(dist.district);
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <Compass size={12} />
                        View on Map
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW TAB 3: UNMAPPED PROJECTS SECTION */}
      {activeTab === 'unmapped' && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Unmapped Projects &amp; Geocoding Exception Queue</div>
              <div className="card-subtitle">
                Projects lacking valid district metadata or verified geographic coordinates. Coordinates are never fabricated.
              </div>
            </div>
            <span className="badge badge-warning">{unmappedProjects.length} Unmapped</span>
          </div>

          <div className="card-body">
            <div
              style={{
                background: 'var(--pale-yellow)',
                border: '1px solid #f5e0a0',
                borderRadius: 'var(--radius-sm)',
                padding: '12px 16px',
                marginBottom: 20,
                fontSize: 12.5,
                color: '#92710a',
                lineHeight: 1.5,
              }}
            >
              <strong>Data Governance Protocol:</strong> In compliance with sovereign infrastructure auditing standards,
              InfraVision AI does not invent or estimate coordinates when location metadata is missing or invalid.
              Assign a recognized Madhya Pradesh district or verified GPS coordinate to enable GIS tracking.
            </div>

            {unmappedProjects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                <CheckCircle2 size={32} color="var(--primary-green)" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-dark)' }}>
                  All projects are successfully geocoded!
                </p>
                <p style={{ fontSize: 12 }}>
                  Every project currently in the database possesses a valid district or coordinates.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Project Name &amp; ID</th>
                      <th>Stated Location</th>
                      <th>Category</th>
                      <th>Sanctioned Budget</th>
                      <th>Status</th>
                      <th>Remediation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unmappedProjects.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="font-semibold" style={{ fontSize: 13 }}>{p.name}</div>
                          <div className="text-muted text-sm">{p.projectId}</div>
                        </td>
                        <td className="text-muted text-sm">{p.location || 'Location Not Specified'}</td>
                        <td>
                          <span className="badge badge-grey">{p.category}</span>
                        </td>
                        <td className="font-semibold">₹{p.budget} Cr</td>
                        <td>
                          <span className="badge badge-warning">{p.status}</span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => onViewProject(p.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <ExternalLink size={12} />
                            Inspect Project
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Map Animation Styles */}
      <style>{`
        @keyframes geoPulse {
          0% {
            transform: scale(0.9);
            opacity: 0.8;
          }
          70% {
            transform: scale(2.2);
            opacity: 0;
          }
          100% {
            transform: scale(2.4);
            opacity: 0;
          }
        }
        .geo-leaflet-popup .leaflet-popup-content-wrapper {
          border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          border: 1px solid var(--border-grey);
        }
        .custom-leaflet-marker {
          background: transparent;
          border: none;
        }
        @media (max-width: 900px) {
          .geo-main-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default GeoIntelligence;
