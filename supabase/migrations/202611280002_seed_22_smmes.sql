-- ============================================================================
-- NCST Synthetic Demo Seed Data (MVP Staging — Zero Live POPIA Records)
-- Seeds: 1 Tenant, 7 RBAC Profiles, 22 Realistic Northern Cape SMMEs,
--        Growth Wheel Assessments, Tasks, Kiosk Enquiries, Calendar & Usage Ledger
-- ============================================================================

INSERT INTO public.tenants (id, slug, name, reg_no, ai_monthly_cap_zar, ai_throttle_pct)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'ncst',
  'Northern Cape SMME Trust (NCST)',
  'IT001234/2020(NC)',
  15000.00,
  85
)
ON CONFLICT (slug) DO NOTHING;

-- Staff & Demo RBAC Profiles
INSERT INTO public.user_profiles (id, tenant_id, smme_id, full_name, email, role, facility) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', NULL, 'Letlhogonolo Mathe', 'ceo@ncst-demo.org.za', 'ceo', 'Kimberley Hub A'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', NULL, 'Kagiso Mokoena', 'pm@ncst-demo.org.za', 'programme_manager', 'Kimberley Hub A'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111111', NULL, 'Thandiwe Ndlovu', 'edo.thandiwe@ncst-demo.org.za', 'edo', 'Kimberley Hub A'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111111', NULL, 'Pieter van der Merwe', 'edo.pieter@ncst-demo.org.za', 'edo', 'Kimberley Hub B'),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111111', NULL, 'Zanele Khumalo', 'finance@ncst-demo.org.za', 'finance', 'Kimberley Hub A'),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111111', NULL, 'Boitumelo Seema', 'kiosk@ncst-demo.org.za', 'kiosk_operator', 'Kimberley Hub A'),
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333301', 'NomsaKgosi (Synthetic Owner)', 'owner.solplaatje@ncst-demo.org.za', 'smme_owner', 'Kimberley Hub A')
ON CONFLICT (email) DO NOTHING;

-- 22 Initial Incubated SMMEs (100% Synthetic Demo Data)
INSERT INTO public.smmes (
  id, tenant_id, legal_name, trading_name, cipc_reg_no, tax_no, vat_no,
  bbbee_level, bbbee_expiry, tax_clearance_expiry, sector, facility, unit_no, district,
  assigned_edo_id, robodt_stage, syb_tier, syb_score,
  is_pdi_owned, is_women_owned, is_youth_owned, is_disability_owned,
  owner_name, owner_id_number, bank_account_number, monthly_revenue_zar, employees_count, status
) VALUES
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', 'Sol Plaatje Solar Components (Pty) Ltd', 'Sol Plaatje Solar', '2022/104512/07', '9045123881', '4120987651', 1, '2027-03-15', '2027-02-28', 'Renewable Energy', 'Kimberley Hub A', 'Unit A-01', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Operate', 'Growth', 78, TRUE, TRUE, FALSE, FALSE, 'Nomsa Kgosi', '8405120481082', '62891044312', 185000, 11, 'Active'),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', 'Kalahari Precision Steelworks (Pty) Ltd', 'Kalahari Steelworks', '2021/882310/07', '9112456702', '4230911204', 1, '2027-01-20', '2027-04-10', 'Manufacturing', 'Kimberley Hub B', 'Bay B-04', 'Frances Baard', '22222222-2222-2222-2222-222222222204', 'Deploy', 'Scale-Ready', 86, TRUE, FALSE, FALSE, FALSE, 'Tshepo Molefe', '8109225109084', '62104589211', 340000, 18, 'Active'),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111111', 'Diamond City Cloud Systems (Pty) Ltd', 'Diamond Cloud ICT', '2023/331904/07', '9234109811', NULL, 1, '2026-12-12', '2027-01-19', 'ICT', 'Kimberley Hub A', 'Suite A-12', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Build', 'Growth', 74, TRUE, TRUE, TRUE, FALSE, 'Lerato Modise', '9602140392081', '4091238471', 92000, 6, 'At Risk'),
  ('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111111', 'Karoo Sun Grid Maintenance (Pty) Ltd', 'Karoo Sun Grid', '2022/550192/07', '9345102931', '4412098123', 1, '2027-05-01', '2027-05-15', 'Renewable Energy', 'Rural Field Outreach', NULL, 'Pixley ka Seme (De Aar)', '22222222-2222-2222-2222-222222222204', 'Operate', 'Growth', 81, TRUE, FALSE, TRUE, FALSE, 'Bongani Sithole', '9407085812087', '62009182311', 210000, 14, 'Active'),
  ('33333333-3333-3333-3333-333333333305', '11111111-1111-1111-1111-111111111111', 'Galeshewe Agro-Packaging Co-op', 'Galeshewe Packaging', '2023/119822/24', '9450129384', NULL, 1, '2027-02-14', '2026-12-05', 'Manufacturing', 'Kimberley Hub B', 'Unit B-02', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Build', 'Foundation', 61, TRUE, TRUE, FALSE, TRUE, 'Mpho Tladi', '8811030291083', '1049823109', 64000, 8, 'At Risk'),
  ('33333333-3333-3333-3333-333333333306', '11111111-1111-1111-1111-111111111111', 'Orange River Fibre & Telemetry (Pty) Ltd', 'Orange River ICT', '2021/774120/07', '9551203948', '4551203948', 2, '2027-06-30', '2027-06-30', 'ICT', 'Rural Field Outreach', NULL, 'ZF Mgcawu (Upington)', '22222222-2222-2222-2222-222222222204', 'Track', 'Scale-Ready', 89, TRUE, FALSE, FALSE, FALSE, 'Hendrik Cloete', '7904185012089', '62781239012', 410000, 22, 'Graduated'),
  ('33333333-3333-3333-3333-333333333307', '11111111-1111-1111-1111-111111111111', 'Kuruman Battery Assembly (Pty) Ltd', 'Kuruman Energy', '2024/091234/07', '9610293847', NULL, 1, '2027-04-22', '2027-04-22', 'Renewable Energy', 'Rural Field Outreach', NULL, 'John Taolo Gaetsewe (Kuruman)', '22222222-2222-2222-2222-222222222203', 'Onboard', 'Foundation', 58, TRUE, TRUE, TRUE, FALSE, 'Dineo Gaborone', '9803210491085', '4019283746', 45000, 4, 'Active'),
  ('33333333-3333-3333-3333-333333333308', '11111111-1111-1111-1111-111111111111', 'Namaqualand Wind & Solar Civils (Pty) Ltd', 'Namaqua Renewables', '2022/612390/07', '9712039485', '4712039485', 1, '2027-07-10', '2027-07-10', 'Renewable Energy', 'Rural Field Outreach', NULL, 'Namakwa (Springbok)', '22222222-2222-2222-2222-222222222204', 'Operate', 'Growth', 79, TRUE, FALSE, FALSE, FALSE, 'Willem Engelbrecht', '8306115092081', '62349012834', 275000, 15, 'Active'),
  ('33333333-3333-3333-3333-333333333309', '11111111-1111-1111-1111-111111111111', 'Roodepan Plastic Recycling & Moulding', 'Roodepan Plastics', '2023/440192/07', '9812340912', NULL, 1, '2026-12-18', '2027-02-01', 'Manufacturing', 'Kimberley Hub B', 'Bay B-07', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Build', 'Foundation', 65, TRUE, TRUE, FALSE, FALSE, 'Charlene Visagie', '8709150192084', '1092837465', 78000, 9, 'Active'),
  ('33333333-3333-3333-3333-333333333310', '11111111-1111-1111-1111-111111111111', 'Barkly West Mine Safety Wear (Pty) Ltd', 'Barkly PPE', '2021/229104/07', '9901238475', '4901238475', 1, '2027-08-01', '2027-08-01', 'Manufacturing', 'Kimberley Hub B', 'Unit B-09', 'Frances Baard', '22222222-2222-2222-2222-222222222204', 'Deploy', 'Scale-Ready', 84, TRUE, TRUE, FALSE, TRUE, 'Grace Msimang', '8012040381086', '62890123456', 295000, 19, 'Active'),
  ('33333333-3333-3333-3333-333333333311', '11111111-1111-1111-1111-111111111111', 'Big Hole Digital Media & Dev (Pty) Ltd', 'Big Hole Digital', '2024/110293/07', '9019283741', NULL, 1, '2027-03-30', '2027-03-30', 'ICT', 'Kimberley Hub A', 'Suite A-05', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Onboard', 'Foundation', 63, TRUE, FALSE, TRUE, FALSE, 'Kabelo Pule', '9905055291082', '4087654321', 52000, 5, 'Active'),
  ('33333333-3333-3333-3333-333333333312', '11111111-1111-1111-1111-111111111111', 'Kathu IoT Fleet Diagnostics (Pty) Ltd', 'Kathu IoT', '2022/778192/07', '9128374650', '4128374650', 1, '2027-05-19', '2027-05-19', 'ICT', 'Rural Field Outreach', NULL, 'John Taolo Gaetsewe (Kathu)', '22222222-2222-2222-2222-222222222204', 'Operate', 'Growth', 80, TRUE, FALSE, TRUE, FALSE, 'Thabo Mokgosi', '9511185481089', '62451092837', 198000, 10, 'Active'),
  ('33333333-3333-3333-3333-333333333313', '11111111-1111-1111-1111-111111111111', 'Postmasburg Solar Water Pumps (Pty) Ltd', 'Postmas Solar Pumps', '2023/665102/07', '9238475610', NULL, 1, '2027-01-11', '2027-01-11', 'Renewable Energy', 'Rural Field Outreach', NULL, 'ZF Mgcawu (Postmasburg)', '22222222-2222-2222-2222-222222222203', 'Build', 'Growth', 71, TRUE, TRUE, FALSE, FALSE, 'Refilwe Booysen', '8908220192087', '1029384756', 112000, 7, 'Active'),
  ('33333333-3333-3333-3333-333333333314', '11111111-1111-1111-1111-111111111111', 'Vaalharts Brick & Paver Works (Pty) Ltd', 'Vaalharts Bricks', '2020/991023/07', '9348576120', '4348576120', 1, '2026-12-01', '2026-12-10', 'Manufacturing', 'Rural Field Outreach', NULL, 'Frances Baard (Jan Kempdorp)', '22222222-2222-2222-2222-222222222204', 'Operate', 'Growth', 73, TRUE, FALSE, FALSE, FALSE, 'Sello Ramphele', '7703145102083', '62910293847', 164000, 16, 'At Risk'),
  ('33333333-3333-3333-3333-333333333315', '11111111-1111-1111-1111-111111111111', 'Kimberley Civic Tech Labs (Pty) Ltd', 'Civic Tech Labs', '2024/220194/07', '9459687123', NULL, 1, '2027-09-01', '2027-09-01', 'ICT', 'Kimberley Hub A', 'Suite A-08', 'Frances Baard', '22222222-2222-2222-2222-222222222203', 'Recruit', 'Pre-Incubation', 49, TRUE, TRUE, TRUE, TRUE, 'Amina Hendricks', '0004120291088', '4056123987', 18000, 3, 'Active'),
  ('33333333-3333-3333-3333-333333333316', '11111111-1111-1111-1111-111111111111', 'Gariep Cold Chain Fabrication (Pty) Ltd', 'Gariep Fabrication', '2022/330198/07', '9560718234', '4560718234', 2, '2027-04-05', '2027-04-05', 'Manufacturing', 'Kimberley Hub B', 'Bay B-11', 'Frances Baard', '22222222-2222-2222-2222-222222222204', 'Operate', 'Growth', 76, TRUE, FALSE, FALSE, FALSE, 'Johan Pretorius', '8207195012085', '62192837465', 225000, 12, 'Active'),
  ('33333333-3333-3333-3333-333333333317', '11111111-1111-1111-1111-111111111111', 'De Aar Biogas & Biochar (Pty) Ltd', 'De Aar Biogas', '2023/881029/07', '9671829345', NULL, 1, '2027-06-14', '2027-06-14', 'Renewable Energy', 'Rural Field Outreach', NULL, 'Pixley ka Seme (De Aar)', '22222222-2222-2222-2222-222222222203', 'Build', 'Foundation', 67, TRUE, TRUE, FALSE, FALSE, 'Nomvula Dlamini', '9101280391082', '1087654329', 88000, 7, 'Active'),
  ('33333333-3333-3333-3333-333333333318', '11111111-1111-1111-1111-111111111111', 'Colesberg Rural Broadband Co-op', 'Colesberg Broadband', '2024/410293/24', '9782930456', NULL, 1, '2027-07-20', '2027-07-20', 'ICT', 'Rural Field Outreach', NULL, 'Pixley ka Seme (Colesberg)', '22222222-2222-2222-2222-222222222204', 'Onboard', 'Pre-Incubation', 54, TRUE, FALSE, TRUE, FALSE, 'Sipho Nkomo', '9709035192084', '4029384751', 31000, 4, 'Active'),
  ('33333333-3333-3333-3333-333333333319', '11111111-1111-1111-1111-111111111111', 'Upington Dried Fruit & Solar Dryers', 'Upington Solar Dryers', '2021/559102/07', '9893041567', '4893041567', 1, '2027-02-28', '2027-02-28', 'Manufacturing', 'Rural Field Outreach', NULL, 'ZF Mgcawu (Upington)', '22222222-2222-2222-2222-222222222203', 'Deploy', 'Scale-Ready', 83, TRUE, TRUE, FALSE, FALSE, 'Annelize van Wyk', '8511250091081', '62789012345', 310000, 17, 'Active'),
  ('33333333-3333-3333-3333-333333333320', '11111111-1111-1111-1111-111111111111', 'Kimberley Smart Metering (Pty) Ltd', 'Smart Metering NC', '2023/129084/07', '9904152678', NULL, 1, '2027-05-09', '2027-05-09', 'ICT', 'Kimberley Hub A', 'Suite A-14', 'Frances Baard', '22222222-2222-2222-2222-222222222204', 'Build', 'Growth', 72, TRUE, FALSE, TRUE, FALSE, 'Katlego Sebonego', '9608175291086', '62019283746', 118000, 6, 'Active'),
  ('33333333-3333-3333-3333-333333333321', '11111111-1111-1111-1111-111111111111', 'Prieska Inverter & Microgrid Tech', 'Prieska Microgrid', '2024/509182/07', '9015263789', NULL, 1, '2027-08-18', '2027-08-18', 'Renewable Energy', 'Kimberley Hub A', 'Unit A-03', 'Pixley ka Seme (Prieska)', '22222222-2222-2222-2222-222222222203', 'Recruit', 'Pre-Incubation', 46, TRUE, TRUE, TRUE, FALSE, 'Zinhle Mthembu', '0102190481083', '4098761234', 22000, 3, 'Active'),
  ('33333333-3333-3333-3333-333333333322', '11111111-1111-1111-1111-111111111111', 'Hartswater Agri-Steel Implements', 'Hartswater Steel', '2022/901823/07', '9126374890', '4126374890', 1, '2027-03-03', '2027-03-03', 'Manufacturing', 'Kimberley Hub B', 'Bay B-01', 'Frances Baard', '22222222-2222-2222-2222-222222222204', 'Track', 'Scale-Ready', 88, TRUE, FALSE, FALSE, FALSE, 'Pietersen Kgomotso', '8005225192080', '62543210987', 385000, 21, 'Graduated')
ON CONFLICT (id) DO NOTHING;

-- Sample Growth Wheel Assessment (Version 1 & Version 2 for Sol Plaatje Solar)
INSERT INTO public.growth_wheel_assessments (tenant_id, smme_id, version, assessed_by, scores, average_score, notes)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333301',
    1,
    '22222222-2222-2222-2222-222222222203',
    '{"Governance":3,"Finance":2,"Market":4,"Operations":3,"People":4,"Product":4,"Technology":3,"Strategy":3,"Funding":2,"Legal":4,"Impact":5,"Sustainability":4}'::JSONB,
    3.42,
    'Baseline Q1 assessment. Cashflow forecasting and working capital facility require EDO support.'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333301',
    2,
    '22222222-2222-2222-2222-222222222203',
    '{"Governance":4,"Finance":3,"Market":4,"Operations":4,"People":4,"Product":5,"Technology":4,"Strategy":4,"Funding":2,"Legal":4,"Impact":5,"Sustainability":5}'::JSONB,
    4.00,
    'Follow-up review: Governance and Operations improved; Funding remains below threshold (2/5).'
  );

-- Auto-triggered & Stage Gate Intervention Tasks
INSERT INTO public.intervention_tasks (tenant_id, smme_id, assigned_edo_id, title, source, dimension, priority, status, due_date)
VALUES
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222203', 'Prepare IDC / SEFA Green Energy working capital pack (Funding scored 2/5)', 'Growth Wheel Auto-Trigger', 'Funding', 'High', 'In Progress', CURRENT_DATE + 7),
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222203', 'Urgent cashflow & debtor collection intervention (Finance scored 2/5)', 'Growth Wheel Auto-Trigger', 'Finance', 'Critical', 'Open', CURRENT_DATE + 3),
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222203', 'Renew SARS Tax Clearance Pin before expiry', 'AI Early Warning', 'Legal', 'Critical', 'Open', CURRENT_DATE + 5);

-- Sample Metered AI & Messaging Usage Ledger
INSERT INTO public.usage_ledger (tenant_id, smme_id, module, model_name, input_tokens, output_tokens, cost_zar, created_by)
VALUES
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333301', 'ai_diagnosis', 'gemini-2.5-flash-lite', 1420, 680, 1.8500, '22222222-2222-2222-2222-222222222203'),
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333303', 'ai_marketing', 'gemini-2.5-flash-lite', 980, 1120, 2.4000, '22222222-2222-2222-2222-222222222203'),
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333305', 'whatsapp_sms', 'whatsapp-cloud-api', 0, 0, 0.4500, '22222222-2222-2222-2222-222222222206');

-- Sample Audit Log
INSERT INTO public.audit_logs (tenant_id, actor_id, actor_name, actor_role, action, entity_type, entity_id, details)
VALUES
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222202', 'Kagiso Mokoena', 'programme_manager', 'ROBODT_STAGE_OVERRIDE', 'smme', '33333333-3333-3333-3333-333333333304', 'Approved fast-track from Build to Operate following Eskom/IPP maintenance contract award.');
