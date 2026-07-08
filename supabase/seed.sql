-- Seed: Initial data for ODD Budget Tracker
-- Description: Populate SDGs (17 UN goals) and governorates (24 Tunisian regions)

-- ============================================
-- Seed: 17 UN Sustainable Development Goals
-- ============================================

INSERT INTO sdgs (number, title_fr, title_ar, color_hex) VALUES
  (1,  'Pas de pauvreté',                                                'القضاء على الفقر',                '#E5243B'),
  (2,  'Faim zéro',                                                      'القضاء التام على الجوع',          '#DDA63A'),
  (3,  'Bonne santé et bien-être',                                       'الصحة الجيدة والرفاه',            '#4C9F38'),
  (4,  'Éducation de qualité',                                           'التعليم الجيد',                    '#C5192D'),
  (5,  'Égalité entre les sexes',                                        'المساواة بين الجنسين',            '#FF3A21'),
  (6,  'Eau propre et assainissement',                                   'المياه النظيفة والنظافة الصحية',  '#26BDE2'),
  (7,  'Énergie propre et d''un coût abordable',                         'طاقة نظيفة وبأسعار معقولة',      '#FCC30B'),
  (8,  'Travail décent et croissance économique',                        'العمل اللائق ونمو الاقتصاد',      '#A21942'),
  (9,  'Industrie, innovation et infrastructure',                        'الصناعة والابتكار والهياكل الأساسية', '#FD6925'),
  (10, 'Inégalités réduites',                                            'الحد من أوجه عدم المساواة',       '#DD1367'),
  (11, 'Villes et communautés durables',                                 'مدن ومجتمعات محلية مستدامة',      '#FD9D24'),
  (12, 'Consommation et production responsables',                        'الاستهلاك والإنتاج المسؤولان',    '#BF8B2E'),
  (13, 'Mesures relatives à la lutte contre les changements climatiques','العمل المناخي',                    '#3F7E44'),
  (14, 'Vie aquatique',                                                  'الحياة تحت الماء',                '#0A97D9'),
  (15, 'Vie terrestre',                                                  'الحياة في البر',                  '#56C02B'),
  (16, 'Paix, justice et institutions efficaces',                        'السلام والعدل والمؤسسات القوية',  '#00689D'),
  (17, 'Partenariats pour la réalisation des objectifs',                 'عقد الشراكات لتحقيق الأهداف',     '#19486A')
ON CONFLICT (number) DO NOTHING;

-- ============================================
-- Seed: 24 Tunisian Governorates
-- ============================================

INSERT INTO governorates (name_fr, name_ar, code) VALUES
  ('Tunis',       'تونس',       '11'),
  ('Ariana',      'أريانة',     '12'),
  ('Ben Arous',   'بن عروس',    '13'),
  ('Manouba',     'منوبة',      '14'),
  ('Nabeul',      'نابل',       '21'),
  ('Zaghouan',    'زغوان',      '22'),
  ('Bizerte',     'بنزرت',      '23'),
  ('Béja',        'باجة',       '31'),
  ('Jendouba',    'جندوبة',     '32'),
  ('Le Kef',      'الكاف',      '33'),
  ('Siliana',     'سليانة',     '34'),
  ('Sousse',      'سوسة',       '41'),
  ('Monastir',    'المنستير',   '42'),
  ('Mahdia',      'المهدية',    '43'),
  ('Sfax',        'صفاقس',      '51'),
  ('Kairouan',    'القيروان',   '61'),
  ('Kasserine',   'القصرين',    '62'),
  ('Sidi Bouzid', 'سيدي بوزيد', '63'),
  ('Gabès',       'قابس',       '71'),
  ('Médenine',    'مدنين',      '72'),
  ('Tataouine',   'تطاوين',     '73'),
  ('Gafsa',       'قفصة',       '81'),
  ('Tozeur',      'توزر',       '82'),
  ('Kébili',      'قبلي',       '83')
ON CONFLICT (name_fr) DO NOTHING;
