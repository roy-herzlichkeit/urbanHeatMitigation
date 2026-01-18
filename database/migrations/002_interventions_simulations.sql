-- ============================================================================
-- Urban Heat Island Mitigation Planner - Database Migrations
-- Migration 002: Interventions and Simulations Schema
-- ============================================================================
-- 
-- This migration adds:
-- - Interventions table for proposed cooling measures
-- - Simulations table for caching simulation results
-- - Simulation results table for zone-level details
-- 
-- Run order: After 001_init_postgis.sql
-- ============================================================================

-- ============================================================================
-- INTERVENTIONS TABLES
-- ============================================================================

-- Interventions table (proposed cooling measures)
CREATE TABLE IF NOT EXISTS interventions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  heat_zone_id UUID REFERENCES heat_zones(id) ON DELETE SET NULL,
  
  -- Identification
  name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Type and status
  intervention_type intervention_type NOT NULL,
  status intervention_status NOT NULL DEFAULT 'proposed',
  
  -- Target area (can be point, line, or polygon)
  target_area GEOMETRY(GEOMETRY, 4326) NOT NULL,
  affected_area_sqm NUMERIC GENERATED ALWAYS AS (
    CASE 
      WHEN GeometryType(target_area) IN ('POLYGON', 'MULTIPOLYGON')
      THEN ST_Area(target_area::geography)
      ELSE 0
    END
  ) STORED,
  
  -- Intervention parameters
  parameters JSONB NOT NULL DEFAULT '{}',
  -- Example parameters for tree_planting:
  -- { "tree_count": 100, "species": "Ficus benghalensis", "spacing_m": 8 }
  -- Example for cool_roof:
  -- { "target_albedo": 0.65, "material": "white_coating", "buildings_count": 50 }
  
  -- Expected impact
  expected_temp_reduction_celsius NUMERIC(3,1),
  expected_cost_usd NUMERIC(12,2),
  implementation_time_months INTEGER,
  
  -- Confidence
  confidence_level VARCHAR(20) DEFAULT 'medium',
  assumptions JSONB DEFAULT '[]',
  
  -- Planning metadata
  proposed_by VARCHAR(255),
  proposed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  approved_by VARCHAR(255),
  approved_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Intervention bundles (grouping related interventions)
CREATE TABLE IF NOT EXISTS intervention_bundles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  
  -- Identification
  name VARCHAR(255) NOT NULL,
  description TEXT,
  scenario_type VARCHAR(50) NOT NULL,  -- 'aggressive', 'moderate', 'conservative', 'custom'
  
  -- Metadata
  total_cost_usd NUMERIC(14,2),
  total_temp_reduction_celsius NUMERIC(4,2),
  implementation_years INTEGER,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Many-to-many: interventions <-> bundles
CREATE TABLE IF NOT EXISTS bundle_interventions (
  bundle_id UUID NOT NULL REFERENCES intervention_bundles(id) ON DELETE CASCADE,
  intervention_id UUID NOT NULL REFERENCES interventions(id) ON DELETE CASCADE,
  priority_order INTEGER DEFAULT 0,
  
  PRIMARY KEY (bundle_id, intervention_id)
);

-- ============================================================================
-- SIMULATIONS TABLES
-- ============================================================================

-- Simulations table (cached simulation runs)
CREATE TABLE IF NOT EXISTS simulations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  intervention_bundle_id UUID REFERENCES intervention_bundles(id) ON DELETE SET NULL,
  
  -- Simulation identification
  name VARCHAR(255),
  scenario_id VARCHAR(50) NOT NULL,
  
  -- Input parameters (for cache key)
  input_hash VARCHAR(64) NOT NULL,  -- SHA-256 of input params
  input_params JSONB NOT NULL,
  -- Example:
  -- { "tree_canopy_increase_percent": 15, "cool_surface_increase_percent": 20, "urban_density_index": 0.6 }
  
  -- Status
  status simulation_status NOT NULL DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  computation_time_ms INTEGER,
  
  -- Results summary
  estimated_temp_delta_celsius NUMERIC(4,2),
  confidence_level VARCHAR(20),
  confidence_score NUMERIC(5,2),
  
  -- Detailed results
  results JSONB,
  -- Contains: effect_breakdown, uncertainty, assumptions, etc.
  
  -- Metadata
  model_version VARCHAR(20) NOT NULL DEFAULT '1.0.0',
  created_by VARCHAR(255),
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ DEFAULT (CURRENT_TIMESTAMP + INTERVAL '24 hours'),
  
  -- Unique constraint for caching
  CONSTRAINT simulations_cache_key UNIQUE (city_id, scenario_id, input_hash)
);

-- Simulation zone results (per-zone breakdown)
CREATE TABLE IF NOT EXISTS simulation_zone_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  simulation_id UUID NOT NULL REFERENCES simulations(id) ON DELETE CASCADE,
  heat_zone_id UUID NOT NULL REFERENCES heat_zones(id) ON DELETE CASCADE,
  
  -- Zone-level results
  baseline_temp_celsius NUMERIC(4,1) NOT NULL,
  simulated_temp_celsius NUMERIC(4,1) NOT NULL,
  temp_reduction_celsius NUMERIC(4,2) GENERATED ALWAYS AS (
    baseline_temp_celsius - simulated_temp_celsius
  ) STORED,
  
  -- Intervention breakdown
  tree_canopy_effect_celsius NUMERIC(4,2),
  cool_surface_effect_celsius NUMERIC(4,2),
  synergy_effect_celsius NUMERIC(4,2),
  
  -- Zone-specific parameters
  zone_multiplier NUMERIC(4,2) DEFAULT 1.0,
  
  -- Priority ranking (computed after simulation)
  priority_rank INTEGER,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT simulation_zone_unique UNIQUE (simulation_id, heat_zone_id)
);

-- ============================================================================
-- INDEXES FOR INTERVENTIONS AND SIMULATIONS
-- ============================================================================

-- Spatial indexes
CREATE INDEX IF NOT EXISTS interventions_target_area_gist_idx 
  ON interventions USING GIST (target_area);

-- Foreign key indexes
CREATE INDEX IF NOT EXISTS interventions_city_id_idx 
  ON interventions (city_id);

CREATE INDEX IF NOT EXISTS interventions_zone_id_idx 
  ON interventions (heat_zone_id);

CREATE INDEX IF NOT EXISTS interventions_status_idx 
  ON interventions (status);

CREATE INDEX IF NOT EXISTS intervention_bundles_city_id_idx 
  ON intervention_bundles (city_id);

CREATE INDEX IF NOT EXISTS simulations_city_id_idx 
  ON simulations (city_id);

CREATE INDEX IF NOT EXISTS simulations_scenario_idx 
  ON simulations (scenario_id);

CREATE INDEX IF NOT EXISTS simulations_input_hash_idx 
  ON simulations (input_hash);

CREATE INDEX IF NOT EXISTS simulations_status_idx 
  ON simulations (status);

CREATE INDEX IF NOT EXISTS simulation_zone_results_sim_id_idx 
  ON simulation_zone_results (simulation_id);

CREATE INDEX IF NOT EXISTS simulation_zone_results_zone_id_idx 
  ON simulation_zone_results (heat_zone_id);

-- Cache expiration index
CREATE INDEX IF NOT EXISTS simulations_expires_at_idx 
  ON simulations (expires_at)
  WHERE status = 'completed';

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-update timestamps
CREATE TRIGGER interventions_updated_at
  BEFORE UPDATE ON interventions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER intervention_bundles_updated_at
  BEFORE UPDATE ON intervention_bundles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- HELPER FUNCTIONS FOR SIMULATIONS
-- ============================================================================

-- Function to generate input hash for caching
CREATE OR REPLACE FUNCTION generate_simulation_hash(params JSONB)
RETURNS VARCHAR(64) AS $$
BEGIN
  RETURN encode(sha256(params::text::bytea), 'hex');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to get or create simulation (cache-aware)
CREATE OR REPLACE FUNCTION get_or_create_simulation(
  p_city_id UUID,
  p_scenario_id VARCHAR(50),
  p_input_params JSONB
) RETURNS UUID AS $$
DECLARE
  v_hash VARCHAR(64);
  v_simulation_id UUID;
BEGIN
  v_hash := generate_simulation_hash(p_input_params);
  
  -- Try to get existing cached result
  SELECT id INTO v_simulation_id
  FROM simulations
  WHERE city_id = p_city_id
    AND scenario_id = p_scenario_id
    AND input_hash = v_hash
    AND status = 'completed'
    AND expires_at > CURRENT_TIMESTAMP;
  
  IF v_simulation_id IS NOT NULL THEN
    -- Update cache hit metadata
    UPDATE simulations SET updated_at = CURRENT_TIMESTAMP WHERE id = v_simulation_id;
    RETURN v_simulation_id;
  END IF;
  
  -- Create new simulation record
  INSERT INTO simulations (city_id, scenario_id, input_hash, input_params, status)
  VALUES (p_city_id, p_scenario_id, v_hash, p_input_params, 'pending')
  ON CONFLICT (city_id, scenario_id, input_hash) 
  DO UPDATE SET status = 'pending', updated_at = CURRENT_TIMESTAMP
  RETURNING id INTO v_simulation_id;
  
  RETURN v_simulation_id;
END;
$$ LANGUAGE plpgsql;

-- Function to clean expired simulations
CREATE OR REPLACE FUNCTION cleanup_expired_simulations()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  WITH deleted AS (
    DELETE FROM simulations
    WHERE expires_at < CURRENT_TIMESTAMP
      AND status = 'completed'
    RETURNING id
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- VIEWS
-- ============================================================================

-- View: Heat zones with intervention counts
CREATE OR REPLACE VIEW heat_zones_with_interventions AS
SELECT 
  hz.*,
  COUNT(i.id) AS intervention_count,
  SUM(CASE WHEN i.status = 'completed' THEN 1 ELSE 0 END) AS completed_interventions,
  COALESCE(SUM(i.expected_temp_reduction_celsius), 0) AS total_expected_reduction
FROM heat_zones hz
LEFT JOIN interventions i ON hz.id = i.heat_zone_id
GROUP BY hz.id;

-- View: Latest simulation per zone
CREATE OR REPLACE VIEW latest_zone_simulations AS
SELECT DISTINCT ON (heat_zone_id)
  szr.*,
  s.scenario_id,
  s.input_params,
  s.confidence_level
FROM simulation_zone_results szr
JOIN simulations s ON szr.simulation_id = s.id
WHERE s.status = 'completed'
ORDER BY heat_zone_id, s.created_at DESC;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

DO $$
DECLARE
  new_tables INTEGER;
BEGIN
  SELECT COUNT(*) INTO new_tables 
  FROM information_schema.tables 
  WHERE table_schema = 'public' 
    AND table_name IN (
      'interventions', 
      'intervention_bundles', 
      'bundle_interventions',
      'simulations', 
      'simulation_zone_results'
    );
  
  RAISE NOTICE 'Migration 002 complete: % intervention/simulation tables created', new_tables;
END $$;
