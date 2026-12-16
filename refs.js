/* DetailDesk – referenced mode-of-action content.
   Every step cites at least one source. A step whose source could not be verified is marked with the key 'PENDING'
   and is shown as "Reference pending" in the app. Uses (indications) are taken from the company VA and cross-checked with the cited sources.
   SP = StatPearls [Internet], NCBI Bookshelf (peer-reviewed, continuously updated). PM = PubMed record. */
(function(){
function SP(a,t){return [t,'StatPearls [Internet]. Treasure Island (FL): StatPearls Publishing; NCBI Bookshelf','https://www.ncbi.nlm.nih.gov/books/n/statpearls/article-'+a+'/'];}
function NBK(n,t,src){return [t,src||'StatPearls [Internet]. NCBI Bookshelf','https://www.ncbi.nlm.nih.gov/books/'+n+'/'];}
function PM(id,t,j){return [t,j+' · PMID '+id,'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'];}
window.REFS={
 pregabalin:SP(27618,'Pregabalin'),nortriptyline:SP(25988,'Nortriptyline'),b12:SP(91317,'Vitamin B12 (Cobalamin)'),
 mecbl:PM(39344358,'Methylcobalamin as a candidate for chronic peripheral neuropathic pain therapy: review of molecular pharmacology action','Korean J Pain. 2024;37(4):299-309'),
 mecbl2:PM(24455309,'Methylcobalamin: a potential vitamin of pain killer','Review'),
 lycopene:PM(2802626,'Lycopene as the most efficient biological carotenoid singlet oxygen quencher','Arch Biochem Biophys. 1989;274(2):532-8'),
 lycopene2:PM(32454630,'Lycopene: Is it beneficial to human health as an antioxidant?','Turk J Pharm Sci. 2017;14(3):311-318'),
 coq10:SP(19680,'Coenzyme Q10'),zinc:SP(77,'Zinc'),folic:SP(21863,'Folic Acid'),iron:SP(23770,'Iron Supplementation'),
 maleax19:PM(30866036,'Antioxidants for male subfertility (Cochrane systematic review)','Cochrane Database Syst Rev. 2019;3:CD007411'),
 maleax:PM(35506389,'Antioxidants for male subfertility (Cochrane systematic review, 90 RCTs)','Cochrane Database Syst Rev. 2022;5:CD007411'),
 vitd:SP(31223,'Vitamin D'),chol:SP(19447,'Cholecalciferol'),calcium:SP(31520,'Calcium Carbonate'),magnesium:SP(24640,'Magnesium'),
 amoxclav:SP(17475,'Amoxicillin Clavulanate'),cefuroxime:SP(159953,'Cefuroxime'),cephalo:SP(19158,'Cephalosporins'),nitrofurantoin:SP(25897,'Nitrofurantoin'),
 probiotics:SP(27756,'Probiotics'),ppi:SP(27894,'Proton Pump Inhibitors (PPI)'),
 domperidone:PM(17488253,'Domperidone: review of pharmacology and clinical applications in gastroenterology','Am J Gastroenterol. 2007'),
 sucralfate:SP(29653,'Sucralfate'),lactulose:SP(24004,'Lactulose'),laxatives:SP(24120,'Laxatives'),udca:SP(30876,'Ursodeoxycholic Acid'),milkthistle:SP(35404,'Milk Thistle'),
 lola:PM(30706422,'L-Ornithine L-Aspartate (LOLA) as a novel approach for therapy of non-alcoholic fatty liver disease','Review'),
 nsaids:SP(25968,'Nonsteroidal Anti-Inflammatory Drugs (NSAIDs)'),diclofenac:SP(40763,'Diclofenac'),acetaminophen:SP(17074,'Acetaminophen'),prostaglandins:SP(27830,'Prostaglandins'),
 serratio:PM(32104332,'The role of serratiopeptidase in the resolution of inflammation','Review'),
 antihist:SP(17695,'Antihistamines'),montelukast:SP(25257,'Montelukast'),ltra:SP(24221,'Leukotriene Receptor Antagonists'),guaif:SP(159926,'Dextromethorphan Guaifenesin'),
 ambroxol:PM(18680446,'Ambroxol in the 21st century: pharmacological and clinical update','Review'),nac:SP(25500,'N-Acetylcysteine'),
 nacmucus:PM(39493366,'Impact of N-acetylcysteine on mucus hypersecretion in the airways: a systematic review','Int J Chron Obstruct Pulmon Dis. 2024;19:2347-2360'),
 theophylline:PM(23672674,'Theophylline (review of bronchodilator and anti-inflammatory mechanisms)','Review'),
 acebrocare:PM(40454226,'CARE: combination of acetylcysteine and acebrophylline in moderate to severe asthma and COPD patients','Clinical study'),
 phenylephrine:SP(27119,'Phenylephrine'),ofloxacin:SP(26140,'Ofloxacin'),itraconazole:SP(23794,'Itraconazole'),topcs:NBK('NBK532940','Topical Corticosteroids'),
 betahistine:PM(11700150,'Histamine and betahistine in the treatment of vertigo: elucidation of mechanisms of action','CNS Drugs. 2001;15(11):853-70'),
 betahistine2:PM(11677834,'Betahistine in the treatment of vertigo. History and clinical implications of recent pharmacological researches','Review'),
 meniere:SP(24956,'Meniere Disease'),hcy:SP(35934,'Hyperhomocysteinemia'),progesterone:SP(27781,'Physiology, Progesterone'),
 ai:NBK('NBK557856','Aromatase Inhibitors'),ovind:NBK('NBK574564','Ovulation Induction Techniques'),estradiol:SP(21377,'Estradiol'),
 glimepiride:SP(38623,'Glimepiride'),sulfonylureas:SP(29673,'Sulfonylureas'),metformin:SP(25065,'Metformin'),dpp4:SP(42001,'Dipeptidyl Peptidase IV (DPP IV) Inhibitors'),
 agi:SP(923,'Alpha Glucosidase Inhibitors'),repaglinide:SP(93347,'Repaglinide'),sglt2:SP(142344,'Sodium-Glucose Transport 2 (SGLT2) Inhibitors'),
 torsemide:SP(89548,'Torsemide'),loop:SP(24416,'Loop Diuretics'),spironolactone:SP(29371,'Spironolactone'),metoprolol:SP(25089,'Metoprolol'),b1:SP(28847,'Selective Beta-1 Blockers'),
 trimetazidine:PM(10720420,'The antianginal drug trimetazidine shifts cardiac energy metabolism from fatty acid oxidation to glucose oxidation by inhibiting mitochondrial long-chain 3-ketoacyl coenzyme A thiolase','Circ Res. 2000'),
 rosuvastatin:SP(31521,'Rosuvastatin'),statins:SP(29463,'Statin Medications'),clopidogrel:SP(19621,'Clopidogrel'),aspirin:NBK('NBK519032','Salicylic Acid (Aspirin)'),
 antiplatelet:NBK('NBK537062','Antiplatelet Medications'),ticagrelor:NBK('NBK548529','Ticagrelor','LiverTox. NIDDK; NCBI Bookshelf'),platelet:SP(27317,'Physiology, Platelet'),
 arb:SP(17585,'Angiotensin II Receptor Blockers (ARB)'),arbhctz:SP(160212,'Angiotensin Receptor Blockers and HCTZ Combination Drugs'),hctz:SP(23072,'Hydrochlorothiazide'),
 keto:PM(27388899,'Adherence to ketoacids/essential amino acids-supplemented low protein diets and new indications for patients with chronic kidney disease','BMC Nephrol. 2016;17(1):63'),
 keto2:PM(42884607,'Ketoanalogues of essential amino acids in chronic kidney disease: from biochemical rationale to conditions for clinical effectiveness','Nutrients. 2026;18(19):3157'),
 cilnidipine:PM(38881084,'Cilnidipine, a dual L/N-type Ca2+ channel blocker in hypertension management: a review','J Assoc Physicians India. 2024;72(4):54-58'),
 cilnirenal:PM(36110460,'Renal function in hypertensive patients receiving cilnidipine and L-type calcium channel blockers: a meta-analysis','Cureus. 2022'),
 ccb:SP(18775,'Calcium Channel Blockers'),amlo:SP(17466,'Amlodipine'),chlor:SP(57164,'Chlorthalidone'),arni:SP(41513,'Sacubitril-Valsartan'),paradigm:PM(25176015,'Angiotensin-neprilysin inhibition versus enalapril in heart failure (PARADIGM-HF)','N Engl J Med. 2014;371(11):993-1004'),
 ivabradine:SP(41577,'Ivabradine'),fenofibrate:SP(66,'Fenofibrate'),fibrate:NBK('NBK538508','Fibric Acid Antilipemic Agents'),febuxostat:SP(37707,'Febuxostat'),duloxetine:SP(20751,'Duloxetine'),
 nicorandil:['Vasodilator therapy: nitrates and nicorandil','Tarkin JM, Kaski JC. Cardiovasc Drugs Ther. 2016;30(4):367-78','https://pmc.ncbi.nlm.nih.gov/articles/PMC5658472/']
};
/* org = body regions highlighted on the 2D map; site = where it acts; target = molecular target */
function M(org,site,target,steps){return {org:org,site:site,target:target,steps:steps};}
var P='PENDING';
var ABX=function(drug,key,extra){return M(['blood','lungs','bladder'],'Site of infection (bacterial cell wall)','Penicillin-binding proteins (PBPs)',[
  ['Bacteria multiply by building a peptidoglycan cell wall.',[key]],
  [drug+' binds penicillin-binding proteins (PBPs), the enzymes that cross-link the cell wall.',[key].concat(extra||[])],
  ['Without cross-linking the wall weakens and the bacterium lyses (bactericidal).',[key,'cephalo']],
  ['The infection is cleared.',[key]]]);};
var NS=function(lead,ref,last,lastRef){return M(['joint','brain'],'Inflamed tissue; brain (paracetamol)','Cyclo-oxygenase (COX-1/COX-2)',[
  ['Tissue injury activates COX enzymes that make prostaglandins, which cause pain, swelling and fever.',['prostaglandins','nsaids']],
  [lead,ref],['Less prostaglandin is made, so pain, inflammation and fever reduce.',['nsaids']],[last,lastRef]]);};
window.MOAREF={
 'rejudeep-nt':M(['nerve','spine','brain'],'Peripheral nerves and spinal cord','α2δ subunit of voltage-gated Ca²⁺ channels',[
  ['Damaged nerves become hyper-excitable and send excess pain signals.',['pregabalin']],
  ['Pregabalin binds the α2δ subunit of voltage-gated calcium channels and reduces release of excitatory neurotransmitters.',['pregabalin']],
  ['Methylcobalamin, the active form of B12, supports nerve regeneration and reduces neuropathic pain signalling.',['mecbl','mecbl2']],
  ['Nortriptyline blocks re-uptake of noradrenaline and serotonin, strengthening descending pain inhibition.',['nortriptyline']]]),
 'deepcharge':M(['blood','heart','nerve'],'All body cells (oxidative stress)','Reactive oxygen species',[
  ['Reactive oxygen species damage cell membranes, proteins and DNA (oxidative stress).',['lycopene2']],
  ['Lycopene is the most efficient carotenoid quencher of singlet oxygen.',['lycopene']],
  ['Antioxidants neutralise free radicals before they injure the cell.',['lycopene2']],
  ['Methylcobalamin supports nerve health; coenzyme Q10 supports mitochondrial energy production.',['b12','coq10']]]),
 'deepcharge-syp':M(['blood','gut'],'All body cells','Reactive oxygen species; micronutrient stores',[
  ['Illness, poor diet and pregnancy increase oxidative stress and nutrient needs.',['lycopene2']],
  ['Lycopene quenches singlet oxygen, a damaging reactive oxygen species.',['lycopene']],
  ['Vitamin B12, folic acid and zinc refill stores needed for blood formation and growth.',['b12','folic','zinc']],
  ['Antioxidant protection plus nutrient repletion support recovery.',['lycopene2','zinc']]]),
 'deepcharge-m':M(['testis','blood'],'Body cells','Reactive oxygen species',[
  ['Oxidative stress can lower energy and vitality.',['lycopene2']],
  ['Antioxidants neutralise free radicals.',['lycopene2']],
  ['Full formula ingredients: reference pending (add from company literature).',[P]],
  ['Supports stamina and wellness.',[P]]]),
 'deepcharge-q':M(['testis'],'Testes / sperm cells','Reactive oxygen species in semen',[
  ['Between 25% and 87% of male subfertility is considered due to oxidative stress.',['maleax19']],
  ['Oral antioxidants aim to reduce oxidative damage to sperm.',['maleax']],
  ['Coenzyme Q10 (ubiquinol) supports mitochondrial energy; zinc is needed for normal sperm production.',['coq10','zinc']],
  ['Cochrane (90 RCTs): antioxidants may improve some semen parameters; evidence certainty is low.',['maleax']]]),
 'd-calup':M(['bone','gut'],'Gut (absorption) and bone','Bone mineralisation',[
  ['Low calcium and vitamin D lead to under-mineralised bone.',['vitd','calcium']],
  ['Vitamin D3 increases intestinal calcium absorption.',['vitd','chol']],
  ['Calcium and magnesium are deposited in bone matrix; zinc supports bone metabolism.',['calcium','magnesium','zinc']],
  ['Better bone mineralisation in pregnancy and lactation.',['calcium','vitd']]]),
 'd-calup-forte':M(['bone','gut'],'Gut and bone','Bone mineralisation',[
  ['Bone loss leaves the matrix porous (osteopenia, osteoporosis).',['calcium','vitd']],
  ['Vitamin D3 increases intestinal calcium absorption.',['vitd','chol']],
  ['Calcium and magnesium mineralise bone. Vitamin K2-7 role: reference pending.',['calcium','magnesium',P]],
  ['Folate, B12 and B6 forms support homocysteine metabolism.',['hcy','folic','b12']]]),
 'deep-d3-nano':M(['bone','gut','muscle'],'Gut, bone, muscle','Vitamin D receptor',[
  ['Vitamin D deficiency reduces calcium absorption and weakens bones and muscles.',['vitd']],
  ['Cholecalciferol (D3) is converted in liver and kidney to active calcitriol.',['chol','vitd']],
  ['Calcitriol acts on the vitamin D receptor to increase gut calcium absorption.',['vitd']],
  ['Corrects deficiency; supports bone and muscle.',['chol']]]),
 'cazodep-xt':M(['blood','gut'],'Gut (absorption) and bone marrow','Haemoglobin synthesis',[
  ['Iron deficiency reduces haemoglobin synthesis, causing anaemia.',['iron']],
  ['Oral ferrous iron is absorbed in the duodenum; vitamin C (ascorbate) enhances absorption.',['iron']],
  ['Iron is incorporated into haemoglobin; folic acid is needed for red-cell production.',['iron','folic']],
  ['Haemoglobin rises and oxygen delivery improves. Zinc supports enzyme function.',['iron','zinc']]]),
 'cazodep-syp':M(['blood','gut'],'Gut and bone marrow','Haemoglobin synthesis',[
  ['Low iron, B12 and folate cause nutritional anaemia.',['iron','b12','folic']],
  ['Iron is absorbed from the gut.',['iron']],
  ['Iron builds haemoglobin; B12 and folic acid are needed for red-cell maturation.',['iron','b12','folic']],
  ['Haemoglobin and energy improve.',['iron']]]),
 'celiclave-625':M(['blood','lungs','bladder'],'Site of infection (bacterial cell wall)','PBPs; β-lactamase',[
  ['Bacteria build a peptidoglycan cell wall; some make β-lactamase that destroys amoxicillin.',['amoxclav']],
  ['Clavulanic acid inhibits β-lactamase, protecting amoxicillin.',['amoxclav']],
  ['Amoxicillin binds penicillin-binding proteins and stops cell-wall cross-linking, so bacteria lyse.',['amoxclav']],
  ['The infection is cleared.',['amoxclav']]]),
 'deepoxime':ABX('Cefuroxime','cefuroxime',['cephalo']),
 'deepfix-200':ABX('Cefixime','cephalo'),'deepfix-ds':ABX('Cefixime','cephalo'),'podkam':ABX('Cefpodoxime','cephalo'),
 'nitrodeep':M(['bladder','kidney'],'Bladder (urine)','Bacterial DNA, ribosomes and enzymes',[
  ['Bacteria multiply in the bladder and cause cystitis.',['nitrofurantoin']],
  ['Nitrofurantoin concentrates in urine; bacterial reductases convert it to reactive intermediates.',['nitrofurantoin']],
  ['These intermediates damage bacterial DNA, ribosomes and other macromolecules.',['nitrofurantoin']],
  ['The bladder is cleared of infection.',['nitrofurantoin']]]),
 'floradeep':M(['gut','uterus'],'Intestine / vaginal flora','Gut microbiota',[
  ['Antibiotics and infection disturb the normal gut flora.',['probiotics']],
  ['Probiotics are live microorganisms that confer a health benefit when given in adequate amounts.',['probiotics']],
  ['They compete with pathogens and support the intestinal barrier.',['probiotics']],
  ['Used for antibiotic-associated diarrhoea and flora restoration.',['probiotics']]]),
 'acidlow-dsr':M(['stomach','brain'],'Stomach parietal cells','H⁺/K⁺-ATPase (proton pump); D2 receptors',[
  ['Parietal-cell proton pumps (H⁺/K⁺-ATPase) secrete acid into the stomach.',['ppi']],
  ['Rabeprazole irreversibly binds the proton pump.',['ppi']],
  ['Acid secretion falls, allowing reflux symptoms and mucosa to heal.',['ppi']],
  ['Domperidone, a peripheral dopamine D2 antagonist, has prokinetic and antiemetic effects.',['domperidone']]]),
 'deepacid-o':M(['stomach'],'Stomach and duodenal lining','Ulcer base',[
  ['Acid and pepsin attack an ulcer or inflamed mucosa.',['sucralfate']],
  ['Sucralfate forms a viscous protective barrier that binds to the ulcer base.',['sucralfate']],
  ['The barrier shields the ulcer from acid, pepsin and bile while it heals.',['sucralfate']],
  ['Oxetacaine provides local anaesthesia: reference pending.',[P]]]),
 'stoolday':M(['gut'],'Colon','Colonic lumen (osmotic)',[
  ['Hard stool moves slowly through the colon.',['laxatives']],
  ['Lactulose is not absorbed; colonic bacteria break it down, drawing water into the colon.',['lactulose']],
  ['Stool softens and gains volume.',['lactulose','laxatives']],
  ['Bowel movements become easier. Lactulose also lowers ammonia in hepatic encephalopathy.',['lactulose']]]),
 'stoolday-plus':M(['gut'],'Colon','Colonic lumen and wall',[
  ['Hard stool and slow motility cause constipation.',['laxatives']],
  ['Liquid paraffin lubricates; magnesium hydroxide draws water in (osmotic).',['laxatives']],
  ['Sodium picosulfate is a stimulant laxative that increases colonic motility.',['laxatives']],
  ['Easier evacuation.',['laxatives']]]),
 'uroslate':M(['bladder','kidney'],'Urine','Urinary pH',[
  ['Acidic urine is associated with burning and uric-acid crystals.',[P]],
  ['Citrate is absorbed and excreted, alkalinising the urine.',[P]],
  ['Higher urinary pH may help dissolve uric-acid crystals.',[P]],
  ['References pending: add urinary alkaliniser source.',[P]]]),
 'deepoliv':M(['liver'],'Liver cells (hepatocytes)','Hepatocyte membranes; ammonia metabolism',[
  ['Toxins, alcohol and fatty liver stress hepatocytes.',['milkthistle']],
  ['Silymarin (milk thistle) has antioxidant, membrane-stabilising effects on hepatocytes.',['milkthistle']],
  ['L-ornithine L-aspartate lowers ammonia by stimulating urea and glutamine synthesis.',['lola']],
  ['Supports liver function.',['milkthistle','lola']]]),
 'ursodeep':M(['liver','gut'],'Liver and bile ducts','Bile-acid pool',[
  ['Hydrophobic, toxic bile acids accumulate in cholestasis and injure liver cells.',['udca']],
  ['Ursodeoxycholic acid replaces them with a hydrophilic, less toxic bile acid.',['udca']],
  ['It improves bile flow and protects hepatocytes.',['udca']],
  ['Used in cholestasis (including of pregnancy), PBC and gallstones.',['udca']]]),
 'impraliv-sp':NS('Diclofenac inhibits COX; paracetamol acts mainly centrally on pain and fever.',['diclofenac','acetaminophen'],'Serratiopeptidase, a proteolytic enzyme, has anti-inflammatory and anti-oedema effects.',['serratio']),
 'dhpl-ap':NS('Aceclofenac (an NSAID) inhibits COX; paracetamol acts centrally.',['nsaids','acetaminophen'],'Combination gives analgesic and anti-inflammatory effects.',['nsaids']),
 'dhpl-sp':NS('Aceclofenac (an NSAID) inhibits COX; paracetamol acts centrally.',['nsaids','acetaminophen'],'Serratiopeptidase, a proteolytic enzyme, has anti-inflammatory and anti-oedema effects.',['serratio']),
 'dhpl-np':NS('Nimesulide (an NSAID) inhibits COX; paracetamol acts centrally.',['nsaids','acetaminophen'],'Combined analgesic and antipyretic effect.',['nsaids','acetaminophen']),
 'dhpl-650':NS('Paracetamol acts mainly in the central nervous system to reduce pain and fever.',['acetaminophen'],'Fever and pain reduce.',['acetaminophen']),
 'dhpl-1000':NS('Paracetamol acts mainly in the central nervous system to reduce pain and fever.',['acetaminophen'],'Fever and pain reduce.',['acetaminophen']),
 'caremon-lc':M(['nose','lungs'],'Nose and airways','H1 receptors; CysLT1 receptors',[
  ['Allergens release histamine and leukotrienes from mast cells.',['antihist','ltra']],
  ['Levocetirizine blocks H1 receptors; montelukast blocks cysteinyl-leukotriene (CysLT1) receptors.',['antihist','montelukast']],
  ['Histamine- and leukotriene-driven swelling, itching and secretion reduce.',['antihist','ltra']],
  ['Used in allergic rhinitis and asthma-related symptoms.',['montelukast','antihist']]]),
 'caremon-xt':M(['lungs'],'Airways','Airway mucus',[
  ['Thick mucus obstructs the airways and causes cough.',['ambroxol']],
  ['Ambroxol promotes mucus clearance and surfactant production; guaifenesin is an expectorant.',['ambroxol','guaif']],
  ['Terbutaline (β2-agonist) bronchodilation: reference pending.',[P]],
  ['Mucus is cleared more easily.',['ambroxol','guaif']]]),
 'pulmodeep':M(['lungs'],'Airways','Airway mucus; inflammation',[
  ['Mucus hypersecretion and inflammation obstruct airways in COPD.',['nacmucus']],
  ['N-acetylcysteine breaks disulfide bonds in mucus and acts as an antioxidant.',['nac','nacmucus']],
  ['Acebrophylline combines ambroxol with a theophylline-derived xanthine (bronchodilator/anti-inflammatory).',['ambroxol','theophylline']],
  ['NAC + acebrophylline improved FEV1 and quality of life in a COPD/asthma study.',['acebrocare']]]),
 'caremon-cp':M(['nose','brain'],'Nasal mucosa; brain','α1 receptors; H1 receptors; COX (central)',[
  ['Common cold causes nasal congestion, runny nose, fever and aches.',['phenylephrine']],
  ['Phenylephrine is an α1-agonist that constricts swollen nasal vessels.',['phenylephrine']],
  ['Diphenhydramine is a first-generation H1 antihistamine that reduces secretions.',['antihist']],
  ['Paracetamol relieves fever and pain.',['acetaminophen']]]),
 'fondastop-c':M(['skin'],'Skin','Bacterial DNA gyrase; fungal ergosterol synthesis; glucocorticoid receptor',[
  ['Mixed skin infections involve bacteria, fungi and inflammation.',['ofloxacin','itraconazole']],
  ['Ofloxacin inhibits bacterial DNA gyrase. Ornidazole: reference pending.',['ofloxacin',P]],
  ['Itraconazole inhibits fungal ergosterol synthesis.',['itraconazole']],
  ['Clobetasol, a super-potent topical corticosteroid, reduces inflammation and itch (short-term use).',['topcs']]]),
 'gidstop':M(['ear','brain'],'Inner ear and vestibular nuclei','Histamine H1 (weak agonist) and H3 (antagonist) receptors',[
  ['Vestibular disorders such as Ménière disease cause vertigo.',['meniere']],
  ['Betahistine is a weak H1 agonist and a more potent H3 antagonist.',['betahistine']],
  ['It increases histamine release in vestibular nuclei and improves inner-ear blood flow.',['betahistine','betahistine2']],
  ['Supports vestibular compensation and reduces vertigo.',['betahistine']]]),
 'wax-aura':M(['ear'],'External ear canal','Cerumen',[
  ['Impacted ear wax blocks the canal.',[P]],['Cerumenolytic drops soften the wax.',[P]],['Wax breaks up for removal.',[P]],['References pending.',[P]]]),
 'dhpl-fol':M(['blood','vessel','uterus'],'Liver and blood (one-carbon metabolism)','Methionine synthase / remethylation',[
  ['Elevated homocysteine is a risk factor for vascular disease and pregnancy complications.',['hcy']],
  ['Folate (L-methylfolate) and vitamin B12 remethylate homocysteine to methionine.',['hcy','folic','b12']],
  ['Vitamin B6 (P-5-P) supports homocysteine clearance via transsulfuration.',['hcy']],
  ['Homocysteine levels fall.',['hcy']]]),
 'dobudeep-sr':M(['uterus'],'Endometrium','Progesterone receptor',[
  ['Progesterone prepares and maintains the endometrium for pregnancy.',['progesterone']],
  ['Micronised progesterone acts on progesterone receptors.',['progesterone']],
  ['It converts the endometrium to a secretory, receptive state and maintains it.',['progesterone']],
  ['Used for luteal support and pregnancy support.',['progesterone']]]),
 'dhpl-let':M(['ovary','brain'],'Ovary / hypothalamic-pituitary axis','Aromatase enzyme',[
  ['Aromatase converts androgens into estrogens.',['ai']],
  ['Letrozole is a reversible, non-steroidal aromatase inhibitor.',['ai','ovind']],
  ['Lower estrogen increases pituitary FSH release.',['ovind']],
  ['FSH stimulates follicle growth and ovulation.',['ovind']]]),
 'dhpl-e2':M(['uterus'],'Endometrium','Estrogen receptor',[
  ['Low estrogen leaves the endometrium thin and causes menopause symptoms.',['estradiol']],
  ['Estradiol binds estrogen receptors.',['estradiol']],
  ['The endometrium proliferates.',['estradiol']],
  ['Used for HRT and endometrial preparation.',['estradiol']]]),
 'gliplite':M(['pancreas','liver'],'Pancreatic β-cells; liver','KATP channel (SUR1); AMPK',[
  ['In type 2 diabetes, insulin secretion and action are inadequate.',['sulfonylureas','metformin']],
  ['Glimepiride binds the sulfonylurea receptor and closes KATP channels on β-cells.',['glimepiride','sulfonylureas']],
  ['β-cells release insulin.',['glimepiride']],
  ['Metformin lowers hepatic glucose output and improves insulin sensitivity.',['metformin']]]),
 'metvilda':M(['pancreas','gut','liver'],'Gut-pancreas axis; liver','DPP-4 enzyme',[
  ['After meals the gut releases incretins (GLP-1) that boost insulin.',['dpp4']],
  ['DPP-4 rapidly degrades incretins.',['dpp4']],
  ['Vildagliptin inhibits DPP-4 so incretins act longer: more insulin, less glucagon.',['dpp4']],
  ['Metformin lowers hepatic glucose output.',['metformin']]]),
 'vogdeep-r':M(['gut','pancreas'],'Small intestine; pancreas','α-glucosidase; KATP channel',[
  ['Intestinal α-glucosidases break carbohydrates into glucose.',['agi']],
  ['Voglibose inhibits α-glucosidase, slowing carbohydrate digestion.',['agi']],
  ['Post-meal glucose rise is blunted.',['agi']],
  ['Repaglinide closes β-cell KATP channels for short, meal-time insulin release.',['repaglinide']]]),
 'dg-turn-m':M(['kidney','liver'],'Proximal tubule of kidney; liver','SGLT2 transporter',[
  ['SGLT2 in the proximal tubule reabsorbs most filtered glucose.',['sglt2']],
  ['Dapagliflozin inhibits SGLT2.',['sglt2']],
  ['Glucose is excreted in urine, lowering blood glucose.',['sglt2']],
  ['Metformin reduces hepatic glucose output.',['metformin']]]),
 'toriflow-s':M(['kidney','heart'],'Loop of Henle; collecting duct','NKCC2 transporter; mineralocorticoid receptor',[
  ['In heart failure and oedema the kidney retains salt and water.',['loop']],
  ['Torsemide inhibits the Na-K-2Cl (NKCC2) co-transporter in the loop of Henle.',['torsemide','loop']],
  ['Spironolactone blocks aldosterone at mineralocorticoid receptors and spares potassium.',['spironolactone']],
  ['Salt and water are excreted; oedema reduces.',['torsemide']]]),
 'deepmet-xl':M(['heart'],'Heart','β1-adrenergic receptors',[
  ['Adrenaline and noradrenaline stimulate cardiac β1 receptors.',['b1']],
  ['Metoprolol selectively blocks β1 receptors.',['metoprolol','b1']],
  ['Heart rate, contractility and blood pressure fall.',['metoprolol']],
  ['Used in hypertension, angina, post-MI and heart failure.',['metoprolol']]]),
 'nicodeep':M(['heart'],'Heart muscle mitochondria','Long-chain 3-ketoacyl-CoA thiolase (3-KAT)',[
  ['Ischaemic myocardium relies on fatty-acid oxidation, which costs more oxygen.',['trimetazidine']],
  ['Trimetazidine inhibits mitochondrial long-chain 3-KAT.',['trimetazidine']],
  ['The heart shifts from fatty-acid to glucose oxidation.',['trimetazidine']],
  ['This metabolic shift is proposed to underlie its antianginal effect.',['trimetazidine']]]),
 'rosedeep-gold':M(['vessel','heart','liver'],'Coronary arteries; platelets; liver','HMG-CoA reductase; P2Y12; COX-1',[
  ['Atherosclerotic plaque narrows arteries; platelets aggregate on it.',['platelet','statins']],
  ['Rosuvastatin inhibits HMG-CoA reductase and lowers LDL cholesterol.',['rosuvastatin','statins']],
  ['Clopidogrel blocks platelet P2Y12; aspirin irreversibly inhibits platelet COX-1.',['clopidogrel','aspirin']],
  ['Reduced platelet aggregation and LDL lower thrombotic risk.',['antiplatelet','statins']]]),
 'ticodeep-90':M(['vessel','heart'],'Platelets in coronary arteries','P2Y12 ADP receptor',[
  ['Activated platelets release ADP, which amplifies aggregation via P2Y12.',['ticagrelor','platelet']],
  ['Ticagrelor is a reversible P2Y12 inhibitor.',['ticagrelor']],
  ['Platelet aggregation is inhibited.',['ticagrelor','antiplatelet']],
  ['Used with low-dose aspirin after acute coronary syndrome.',['ticagrelor']]]),
 'prosartan':M(['vessel','kidney'],'Blood vessels; kidney','Angiotensin II type 1 (AT1) receptor',[
  ['Angiotensin II acts on AT1 receptors to constrict vessels and retain salt.',['arb']],
  ['Telmisartan selectively blocks AT1 receptors.',['arb']],
  ['Vessels relax and blood pressure falls.',['arb']],
  ['ARBs are used in hypertension and diabetic kidney disease.',['arb']]]),
 'prosartan-h':M(['vessel','kidney'],'Blood vessels; distal tubule','AT1 receptor; Na-Cl co-transporter',[
  ['Angiotensin II acts on AT1 receptors to raise BP.',['arb']],
  ['Telmisartan blocks AT1 receptors.',['arb']],
  ['Hydrochlorothiazide inhibits Na-Cl reabsorption in the distal tubule.',['hctz']],
  ['Complementary mechanisms give greater BP reduction.',['arbhctz']]]),
 'prosartan-am':M(['vessel','heart'],'Blood vessels (arterial smooth muscle)','AT1 receptor; L-type Ca²⁺ channel',[
  ['Angiotensin II acts on AT1 receptors to constrict vessels and raise BP.',['arb']],
  ['Telmisartan blocks AT1 receptors.',['arb']],
  ['Amlodipine blocks L-type calcium channels, relaxing arterial smooth muscle.',['amlo','ccb']],
  ['Amlodipine half-life of 30–50 h supports once-daily dosing.',['amlo']]]),
 'prosartan-ct':M(['vessel','kidney'],'Blood vessels; distal convoluted tubule','AT1 receptor; Na-Cl co-transporter',[
  ['Angiotensin II acts on AT1 receptors to raise BP.',['arb']],
  ['Telmisartan blocks AT1 receptors.',['arb']],
  ['Chlorthalidone inhibits the Na-Cl symporter in the distal convoluted tubule.',['chlor']],
  ['Chlorthalidone is a first-line diuretic for hypertension (ACC/AHA 2017).',['chlor']]]),
 'creatlog':M(['kidney','blood'],'Body tissues; kidney','Transamination of keto-acids',[
  ['In CKD, nitrogen waste (urea) accumulates.',['keto','keto2']],
  ['Keto-analogues are nitrogen-free precursors of essential amino acids.',['keto2']],
  ['They are transaminated to amino acids, using up nitrogen.',['keto2']],
  ['Used with a low-protein diet to reduce uraemic load while keeping nutrition.',['keto','keto2']]]),
 'prosartan-mt':M(['vessel','heart'],'Blood vessels; heart','AT1 receptor; β1-adrenergic receptor',[
  ['Angiotensin II and sympathetic drive both raise BP.',['arb','b1']],
  ['Telmisartan blocks AT1 receptors.',['arb']],
  ['Metoprolol blocks cardiac β1 receptors, slowing heart rate and lowering output.',['metoprolol','b1']],
  ['Complementary mechanisms lower BP and myocardial oxygen demand.',['metoprolol']]]),
 'prosartan-trio':M(['vessel','heart'],'Blood vessels; sympathetic nerve endings; heart','AT1 receptor; L/N-type Ca²⁺ channels; β1 receptor',[
  ['Telmisartan blocks AT1 receptors.',['arb']],
  ['Cilnidipine blocks L-type (vessel) and N-type (nerve) calcium channels.',['cilnidipine']],
  ['Metoprolol blocks cardiac β1 receptors and slows heart rate.',['metoprolol']],
  ['Three mechanisms together lower BP further.',['arb','ccb','b1']]]),
 'rosedeep-10':M(['liver','vessel'],'Liver','HMG-CoA reductase',[
  ['The liver makes cholesterol via HMG-CoA reductase.',['statins']],
  ['Rosuvastatin inhibits HMG-CoA reductase.',['rosuvastatin']],
  ['Liver cells raise LDL receptors and clear LDL from blood.',['statins']],
  ['Lower LDL reduces atherosclerotic risk.',['statins']]]),
 'rosedeep-f10':M(['liver','vessel'],'Liver; plasma lipoproteins','HMG-CoA reductase; PPAR-α',[
  ['Rosuvastatin inhibits HMG-CoA reductase and lowers LDL.',['rosuvastatin']],
  ['Fenofibrate activates PPAR-α.',['fenofibrate','fibrate']],
  ['Lipoprotein lipase rises; triglyceride-rich particles are cleared and HDL rises.',['fenofibrate']],
  ['Fenofibrate is preferred over gemfibrozil when combined with a statin.',['fibrate']]]),
 'rosedeep-a':M(['liver','vessel','heart'],'Liver; platelets','HMG-CoA reductase; COX-1',[
  ['Plaque narrows arteries and platelets aggregate on it.',['platelet','statins']],
  ['Rosuvastatin lowers LDL cholesterol.',['rosuvastatin','statins']],
  ['Aspirin irreversibly inhibits platelet COX-1, reducing thromboxane A2.',['aspirin','antiplatelet']],
  ['Lower LDL and less platelet aggregation reduce thrombotic events.',['antiplatelet','statins']]]),
 'toriflow':M(['kidney'],'Thick ascending loop of Henle','NKCC2 transporter',[
  ['In heart failure and oedema the kidney retains salt and water.',['loop']],
  ['Torsemide inhibits the Na-K-2Cl (NKCC2) co-transporter.',['torsemide','loop']],
  ['Salt and water are excreted.',['torsemide']],
  ['Oedema and blood pressure fall.',['torsemide']]]),
 'toriflow-md':M(['kidney'],'Thick ascending loop of Henle','NKCC2 transporter',[
  ['In heart failure and oedema the kidney retains salt and water.',['loop']],
  ['Torsemide inhibits the Na-K-2Cl (NKCC2) co-transporter.',['torsemide','loop']],
  ['Salt and water are excreted.',['torsemide']],
  ['Oedema and blood pressure fall.',['torsemide']]]),
 'ivakam-5':M(['heart'],'Sinoatrial node','HCN channel (If current)',[
  ['The If "funny" current sets the pacemaker rate of the SA node.',['ivabradine']],
  ['Ivabradine selectively blocks the If channel.',['ivabradine']],
  ['Heart rate falls without loss of contractility.',['ivabradine']],
  ['Longer diastole improves coronary filling and lowers oxygen demand.',['ivabradine']]]),
 'nicokam':M(['vessel','heart'],'Coronary and peripheral arteries; veins','K-ATP channel; guanylate cyclase',[
  ['In angina, myocardial oxygen demand exceeds supply.',['nicorandil']],
  ['Nicorandil opens K-ATP channels, relaxing arteries.',['nicorandil']],
  ['Its nitrate group releases NO, relaxing veins.',['nicorandil']],
  ['Reduced pre-load and after-load plus coronary dilation relieve angina.',['nicorandil']]]),
 'febuxadeep-40':M(['liver','joint','blood'],'Liver; tissues','Xanthine oxidase',[
  ['Purines are converted to uric acid by xanthine oxidase.',['febuxostat']],
  ['Febuxostat inhibits xanthine oxidase.',['febuxostat']],
  ['Serum uric acid falls.',['febuxostat']],
  ['Urate crystals dissolve over time and gout flares decrease.',['febuxostat']]]),
 'vogdeep-gm1':M(['pancreas','gut','liver'],'Pancreatic β-cells; small intestine; liver','KATP channel; α-glucosidase; AMPK',[
  ['Glimepiride closes β-cell KATP channels and releases insulin.',['glimepiride','sulfonylureas']],
  ['Voglibose inhibits intestinal α-glucosidase, slowing carbohydrate absorption.',['agi']],
  ['Metformin reduces hepatic glucose output.',['metformin']],
  ['Fasting and post-meal glucose both fall.',['metformin','agi']]]),
 'vogdeep-gm2':M(['pancreas','gut','liver'],'Pancreatic β-cells; small intestine; liver','KATP channel; α-glucosidase; AMPK',[
  ['Glimepiride closes β-cell KATP channels and releases insulin.',['glimepiride','sulfonylureas']],
  ['Voglibose inhibits intestinal α-glucosidase, slowing carbohydrate absorption.',['agi']],
  ['Metformin reduces hepatic glucose output.',['metformin']],
  ['Fasting and post-meal glucose both fall.',['metformin','agi']]]),
 'dg-turn':M(['kidney','heart'],'Proximal tubule of kidney','SGLT2 transporter',[
  ['SGLT2 reabsorbs most filtered glucose in the proximal tubule.',['sglt2']],
  ['Dapagliflozin inhibits SGLT2.',['sglt2']],
  ['Glucose and sodium are excreted in urine.',['sglt2']],
  ['Glucose, weight and BP fall; heart and kidney outcomes improve.',['sglt2']]]),
 'rejudeep-d':M(['nerve','spine'],'Dorsal root & spinal cord','α2δ subunit; SERT / NET',[
  ['Damaged nerves fire excessively and send pain signals.',['pregabalin']],
  ['Pregabalin binds α2δ and reduces excitatory neurotransmitter release.',['pregabalin']],
  ['Duloxetine blocks serotonin and noradrenaline re-uptake.',['duloxetine']],
  ['Descending inhibitory pathways damp pain in the dorsal horn.',['duloxetine']]]),
 'dhpl-p':M(['brain'],'Brain (hypothalamus)','Central COX',[
  ['Infection raises prostaglandins in the brain, resetting the temperature set-point.',['acetaminophen']],
  ['Paracetamol reduces prostaglandin production centrally.',['acetaminophen']],
  ['Fever and pain fall without stomach irritation.',['acetaminophen']],
  ['Dose by weight: 10–15 mg/kg every 4–6 hours.',['acetaminophen']]]),
 'deepacid':M(['stomach'],'Stomach and duodenal lining','Ulcer base',[
  ['Acid and pepsin attack an ulcer or inflamed mucosa.',['sucralfate']],
  ['Sucralfate forms a viscous protective barrier that binds to the ulcer base.',['sucralfate']],
  ['The barrier shields the ulcer from acid, pepsin and bile while it heals.',['sucralfate']],
  ['Very little is absorbed; it acts locally.',['sucralfate']]]),
 'deepcharge-kit':M(['blood','heart'],'All body cells (oxidative stress)','Reactive oxygen species; mitochondria',[
  ['Reactive oxygen species damage cell membranes, proteins and DNA (oxidative stress).',['lycopene2']],
  ['Antioxidants neutralise free radicals before they injure the cell.',['lycopene2']],
  ['Coenzyme Q10 carries electrons in the mitochondrial energy chain.',['coq10']],
  ['Omega-3, carnitine and arginine: reference pending (add from company literature).',[P]]]),
 'deepcharge-zero':M(['blood','heart'],'All body cells','Reactive oxygen species; micronutrient stores',[
  ['Oxidative stress rises in heart disease and diabetes.',['lycopene2']],
  ['Lycopene quenches singlet oxygen, a damaging reactive oxygen species.',['lycopene']],
  ['Antioxidants neutralise free radicals.',['lycopene2']],
  ['Taurine, ginseng and amino acids: as per company literature.',[P]]]),
 'valbutril':M(['heart','vessel','kidney'],'Heart, blood vessels and kidney','Neprilysin; AT1 receptor',[
  ['In heart failure, RAAS activation drives vasoconstriction, salt retention and remodelling.',['arni']],
  ['Sacubitril inhibits neprilysin, so natriuretic peptides persist – vasodilation and natriuresis.',['arni']],
  ['Valsartan blocks AT1 receptors, countering the angiotensin II rise from neprilysin inhibition.',['arni']],
  ['PARADIGM-HF: fewer cardiovascular deaths and heart-failure hospitalisations than enalapril.',['paradigm']]]),
 'tosles':M(['vessel','kidney','heart'],'Vascular smooth muscle; sympathetic nerve endings','L-type and N-type Ca²⁺ channels',[
  ['Calcium entry through L-type channels contracts vascular smooth muscle.',['ccb']],
  ['Cilnidipine blocks both L-type and N-type calcium channels.',['cilnidipine']],
  ['L-type block dilates vessels; N-type block reduces sympathetic noradrenaline release.',['cilnidipine']],
  ['Meta-analysis: more favourable renal effects than L-type CCBs.',['cilnirenal']]])
};
})();
/* Open-access full texts (PubMed Central) and public-domain FDA labels (DailyMed) */
window.OA={mecbl:'PMC11450300',cilnirenal:'PMC9461693',keto:'PMC4936289',keto2:'PMC13666584',lycopene2:'PMC7227929'};
window.FDA={'rejudeep-nt':['pregabalin','nortriptyline'],'celiclave-625':['amoxicillin and clavulanate potassium'],'deepoxime':['cefuroxime axetil'],'deepfix-200':['cefixime'],'deepfix-ds':['cefixime'],'podkam':['cefpodoxime proxetil'],
 'nitrodeep':['nitrofurantoin'],'acidlow-dsr':['rabeprazole'],'deepacid-o':['sucralfate'],'stoolday':['lactulose'],'ursodeep':['ursodiol'],'impraliv-sp':['diclofenac potassium','acetaminophen'],'dhpl-650':['acetaminophen'],'dhpl-1000':['acetaminophen'],
 'caremon-lc':['levocetirizine','montelukast'],'caremon-xt':['terbutaline','guaifenesin'],'pulmodeep':['acetylcysteine'],'caremon-cp':['phenylephrine','diphenhydramine'],'fondastop-c':['ofloxacin','itraconazole','clobetasol propionate'],
 'dobudeep-sr':['progesterone'],'dhpl-let':['letrozole'],'dhpl-e2':['estradiol valerate'],'gliplite':['glimepiride','metformin'],'metvilda':['metformin'],'vogdeep-r':['repaglinide'],'dg-turn-m':['dapagliflozin and metformin'],
 'toriflow-s':['torsemide','spironolactone'],'deepmet-xl':['metoprolol succinate'],'rosedeep-gold':['rosuvastatin','clopidogrel','aspirin'],'ticodeep-90':['ticagrelor'],'prosartan':['telmisartan'],'prosartan-am':['telmisartan and amlodipine'],'prosartan-ct':['telmisartan and chlorthalidone'],'prosartan-h':['telmisartan and hydrochlorothiazide'],'deep-d3-nano':['cholecalciferol'],'prosartan-mt':['telmisartan','metoprolol succinate'],'prosartan-trio':['telmisartan','metoprolol succinate'],'rosedeep-10':['rosuvastatin'],'rosedeep-f10':['rosuvastatin','fenofibrate'],'rosedeep-a':['rosuvastatin','aspirin'],'toriflow':['torsemide'],'toriflow-md':['torsemide'],'ivakam-5':['ivabradine'],'febuxadeep-40':['febuxostat'],'vogdeep-gm1':['glimepiride','metformin'],'vogdeep-gm2':['glimepiride','metformin'],'dg-turn':['dapagliflozin'],'rejudeep-d':['pregabalin','duloxetine'],'dhpl-p':['acetaminophen'],'deepacid':['sucralfate'],'valbutril':['sacubitril and valsartan']};
