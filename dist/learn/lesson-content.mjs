export const sources = {
  coal: ['Jevons, The Coal Question, chapter VII', 'https://www.inist.org/Library/1865.Jevons.The_Coal_Question.Macmillan.pdf#page=81'],
  watt: ['Science Museum Group, Watt’s separate condenser', 'https://collection.sciencemuseumgroup.org.uk/objects/co50928/watts-second-separate-condenser-1765-condensers'],
  gutenberg: ['Library of Congress, The Gutenberg Bible', 'https://guides.loc.gov/gutenberg'],
  print: ['Library of Congress, Early Moments in American Printing', 'https://www.loc.gov/exhibits/bay-psalm-book-and-american-printing/online-exhibition.html'],
  bessen: ['James Bessen, Toil and Technology (2015), pp. 16–19', 'https://www.imf.org/external/pubs/ft/fandd/2015/03/pdf/fd0315.pdf#page=21'],
  tellers: ['U.S. Bureau of Labor Statistics, Tellers', 'https://www.bls.gov/ooh/office-and-administrative-support/tellers.htm'],
  visicalc: ['The Computer Museum, VisiCalc and Software Arts (1986)', 'https://tcm.computerhistory.org/reports/TCMReportSummer1986.pdf#page=10'],
  moore: ['Gordon Moore, Cramming More Components onto Integrated Circuits (1965)', 'https://web.stanford.edu/class/cs114/readings/moore.pdf'],
  timeline: ['Computer History Museum, Software & Languages', 'https://www.computerhistory.org/timeline/software-languages/'],
  web: ['CERN, A Short History of the Web', 'https://home.cern/science/computing/the-birth-of-the-web/short-history-web/'],
  roads: ['Duranton and Turner, The Fundamental Law of Road Congestion (2011)', 'https://doi.org/10.1257/aer.101.6.2616'],
  masai: ['MASAI trial, screening performance and reading workload (2025)', 'https://doi.org/10.1016/S2589-7500(24)00267-X'],
};

export const historyStages = [
  { label: 'Early engine', title: 'A boiler and a pump', images: ['early-steam-engine', 'newcomen-drawing'] },
  { label: 'Watt’s design', title: 'The cylinder stays hot', images: ['improved-steam-engine'] },
  { label: 'Lower cost', title: 'Same work, smaller fuel bill', bars: [['Before', 100], ['After', 58]], note: 'Illustrative fuel use for the same work.' },
  { label: 'More uses', title: 'Steam power can enter more markets', diagram: ['Lower fuel cost', 'More sites can justify an engine'] },
  { label: 'Steam spreads', title: 'One power source, many applications', images: ['coal-mining', 'steam-factory', 'steam-railway'] },
  { label: 'Total coal', title: 'Predict what happens to total coal use' },
];

export const flowNodes = {
  innovation: ['Technological innovation', 'A new tool changes how work gets done.', 'For example, software can search hundreds of legal documents quickly.'],
  efficiency: ['Greater efficiency', 'A producer needs less of a resource to deliver a unit of work.', 'A review goes from two paid human hours to one and a half.'],
  cost: ['Lower production cost per unit', 'If the time saving is worth more than adopting and operating the tool costs, the total cost can fall.', 'A $30 labour saving and a $10 tool cost leave a $20 cost saving.'],
  prices: ['Lower buyer prices', 'Pass-through measures how much of the cost saving reaches buyers. Lower prices can make a service affordable or worth buying more often.', 'A firm passes through half of a $20 cost saving, so its fee drops by $10.'],
  profits: ['Higher margins and viable offers', 'At the same price, a lower cost can raise margins. Firms may invest in capacity, enter underserved places or offer a service they could not previously cover.', 'A practice can now cover the cost of a lower-priced fixed-fee service if enough clients want it.'],
  existing: ['Existing markets expand', 'New buyers enter, regular buyers purchase more often, or clients ask for deeper work.', 'A business sends routine contracts for review as well as its largest contracts.'],
  newMarkets: ['New markets become viable', 'A new service can take off when providers can deliver it at a cost buyers are willing to cover.', 'Cheaper software development can bring a specialised booking tool within reach for small organisations.'],
};

export const mechanisms = [
  { title: 'New customers', colour: 'blue', text: 'Households previously priced out of legal advice may now be able to afford an initial consultation.', image: 'legal-services' },
  { title: 'More frequent purchases', colour: 'blue', text: 'Businesses can send all contracts for legal review, including routine contracts they once handled alone.', visual: 'Occasional review → Routine review' },
  { title: 'Greater depth or quality', colour: 'teal', text: 'Clients can ask for a wider search of relevant cases and a fuller review of the risks.', visual: 'Standard review → Broader research' },
  { title: 'Entirely new applications', colour: 'purple', text: 'Printing enabled new forms such as periodicals. In software, lower development costs can enable services built for much smaller audiences.', image: 'printing-press' },
];

export const timeline = [
  {
    id: 'print', date: 'c. 1455', label: 'Printing', title: 'What else could a press print?',
    images: ['printing-press'],
    facts: [
      'Each handwritten copy required a scribe to reproduce the text.',
      'In mid-fifteenth-century Mainz, Gutenberg and his collaborators used movable metal type to make repeated impressions.',
      'Once the type was set, another copy could be printed with less copying labour.',
      'Printers could offer more copies and test formats for different readers.',
      'Surviving copies, newspapers, pamphlets and primers document a widening range of print uses.',
      'The example shows how cheaper reproduction can expand categories. Total historical labour and paper savings would need separate measurement.',
    ],
    sources: ['gutenberg', 'print'],
  },
  {
    id: 'coal', date: '1700s–1800s', label: 'Steam', title: 'From mine pumps to railways',
    images: ['steam-railway', 'john-bull'],
    facts: [
      'Mines needed a reliable power source to remove water.',
      'Newcomen’s atmospheric engine powered pumps. Watt’s separate condenser improved fuel efficiency.',
      'Doing the same work with less fuel reduced its operating cost.',
      'Steam power found uses in mining, manufacturing and transport.',
      'Jevons described expanding coal-powered activity in nineteenth-century Britain.',
      'Fuel per unit of work and total fuel move independently when activity changes. Jevons’ historical account does not isolate the effect of Watt’s design from other changes.',
    ],
    sources: ['watt', 'coal'],
  },
  {
    id: 'software', date: '1940s–today', label: 'Software', title: 'What became worth building?',
    images: ['early-computing', 'software-engineering'],
    facts: [
      'Early programmers worked close to the machine, sometimes configuring switches and cables.',
      'Languages, personal computers, the web, mobile platforms and AI tools changed how people build and distribute software.',
      'Reusable tools can reduce implementation effort for specific tasks.',
      'Lower costs and wider distribution can support software for smaller groups and entirely new settings.',
      'Each era produced new application categories, including office software, websites and mobile services.',
      'A larger software market can add maintenance and oversight. Historical application growth alone cannot establish a rebound in paid developer hours.',
    ],
    sources: ['timeline', 'web'],
  },
  {
    id: 'chips', date: '1965', label: 'Computing', title: 'More computing in less space',
    images: ['microprocessor', 'personal-computing'],
    facts: [
      'Early digital computing needed large, expensive machines.',
      'Integrated circuits made it possible to put increasing numbers of components on a chip.',
      'For some operations, computation became cheaper and needed less physical equipment.',
      'As computing became more accessible, it could serve more people, devices and tasks.',
      'Room-sized systems were joined by personal computers and smaller embedded devices.',
      'Moore’s observation was about component density and cost trends. It does not measure the rebound in total electricity or paid labour.',
    ],
    sources: ['moore', 'timeline'],
  },
  {
    id: 'atm', date: '1960s onward', label: 'ATMs', title: 'A smaller staff, more branches?',
    images: ['bank-branch', 'atm'],
    facts: [
      'Customers relied on bank staff for routine cash transactions.',
      'ATMs automated withdrawals and other standard transactions.',
      'A branch could handle some of the same transactions with fewer tellers.',
      'Lower branch operating costs could support additional branches. Other business and regulatory changes also mattered.',
      'Bessen reports that tellers per branch in an average urban market fell from 20 to 13 between 1988 and 2004, while urban branches increased 43%. He also reports that US teller jobs held up during the rollout.',
      'Per-branch staffing and branch counts can pull in opposite directions. These urban figures do not establish a national trend. BLS now projects declining teller employment.',
    ],
    sources: ['bessen', 'tellers'],
  },
  {
    id: 'sheets', date: '1979', label: 'Spreadsheets', title: 'Recalculate with one edit',
    images: ['spreadsheet', 'personal-computing'],
    facts: [
      'Changing an assumption on a paper worksheet meant recalculating dependent figures by hand.',
      'VisiCalc brought automatic recalculation to the Apple II in 1979.',
      'An analyst could update a calculation with fewer manual steps.',
      'Analysts could try more assumptions and use spreadsheets for new budgeting or planning tasks.',
      'Electronic spreadsheets became an important personal-computing application after VisiCalc.',
      'The scope for extra analysis is clear. This example does not determine total staff time spent analysing spreadsheets.',
    ],
    sources: ['visicalc', 'timeline'],
  },
  {
    id: 'roads', date: '2011 study', label: 'Highways', title: 'Who uses the extra lane?',
    images: ['highway'],
    facts: [
      'Crowding makes trips slower and less attractive at peak times.',
      'A highway expansion increases capacity and can initially reduce delay for a fixed number of trips.',
      'With the original trips held fixed, drivers may spend less time on the road.',
      'Drivers can take longer or more frequent trips, change routes, or relocate over time.',
      'Duranton and Turner estimated that vehicle-kilometres rose roughly proportionally with interstate lane-kilometres across the US cities they studied.',
      'This is evidence of induced travel. The study’s travel measure does not by itself establish a rise in total delay or fuel use.',
    ],
    sources: ['roads'],
  },
  {
    id: 'radiology', date: '2025 report', label: 'Radiology', title: 'Reading fewer scans per screening round',
    images: [],
    facts: [
      'Reading mammograms uses scarce specialist time. Standard double reading asks two readers to review examinations.',
      'The Swedish MASAI trial used AI to help select examinations for single or double reading and to support detection.',
      'Fewer readings could free specialist time under this protocol.',
      'A provider could use freed capacity to screen more people if funding, equipment and eligible demand allow it.',
      'The trial’s screening-performance analysis found 44.2% fewer screen readings in the AI-supported group.',
      'The measured outcome is reading workload within a trial. Induced screening volume and total radiologist employment remain separate questions.',
    ],
    sources: ['masai'],
  },
];

export const printing = [
  ['Books', 'Printers could make multiple copies from the same set type.', 'printed-book'],
  ['Newspapers', 'A recurring publication could bring news to regular readers.', 'historical-newspaper'],
  ['Pamphlets', 'Short runs made it easier to circulate arguments and appeals.', 'historical-pamphlet'],
  ['Educational materials', 'Printed primers and exercises could reach more classrooms.'],
  ['Instruction manuals', 'The same instructions could travel with every copy of a product.'],
];

export const softwareEras = [
  ['Machine code', 'An early machine could carry out a long calculation once someone gave it exact instructions.', 'early-computing'],
  ['High-level languages', 'A language such as FORTRAN let researchers write mathematical expressions more directly.', 'early-computing'],
  ['Personal computing', 'Applications could run on desks and support jobs such as household or business budgeting.', 'personal-computing'],
  ['Web applications', 'Browsers made it possible to distribute a catalogue or booking service without installing it on every device.'],
  ['Mobile applications', 'Phone hardware and distribution platforms made uses such as navigation and field reporting practical.'],
  ['AI-assisted development', 'Code assistants may make a prototype or a small internal tool worth trying, with review and testing still to do.', 'software-engineering'],
];

export const constraints = [
  ['Fixed or saturated demand', 'An LED needs less electricity for comparable light. If a household lights the same rooms for the same hours, savings stay close to the engineering estimate.', 'led-lighting'],
  ['Complete substitution', 'If a service needs zero hours from the occupation after automation, additional units still use zero hours from that occupation. New complementary services may use human time.'],
  ['Transition costs', 'A worker can lose a role before another is available. Training, location, qualifications and hiring constraints can slow the move.'],
  ['Limited price pass-through', 'If firms keep most of the saving, prices move less and buyers have less reason to buy more. Investment and new offerings can still change the market.'],
  ['Insufficient demand elasticity', 'A lower price may bring in too little additional work to offset the time saved on each unit.'],
  ['Market and physical constraints', 'Budgets, time, equipment, regulation and scarce complementary inputs can limit how far activity expands.'],
];

export const decisions = {
  human: ['Does each unit still need the resource you are tracking?', 'price', 'zero'],
  price: ['Will buyers see a noticeably lower price?', 'response', 'opportunity'],
  opportunity: ['Can firms profitably expand access or offer a new service buyers want?', 'capacity', 'weakPrice'],
  response: ['Would buyers respond strongly to that change?', 'capacity', 'weakDemand'],
  capacity: ['Can budgets, staffing and infrastructure support much more activity?', 'plausible', 'limited'],
  zero: ['No resource use in this service', 'More units still use zero of the tracked resource per unit. Look at complementary work separately.'],
  weakPrice: ['A weaker price pathway', 'Little price movement and few viable new offers leave less reason to expect strong rebound.'],
  weakDemand: ['A weaker demand response', 'If buyers only modestly increase purchases, some of the initial saving may be offset.'],
  limited: ['Growth meets a constraint', 'A separate bottleneck can limit expansion even when the service becomes cheaper or easier to produce.'],
  plausible: ['Strong rebound is possible', 'Compare the increase in activity with the saving per unit. A positive response alone does not establish backfire.'],
};

export const quiz = [
  { question: 'Does greater efficiency always reduce total resource use?', answers: ['Yes, efficiency guarantees lower use.', 'No, total use also depends on how much activity expands.', 'No, efficiency always increases use.'], correct: 1, why: 'Each unit uses less, while the number of units may grow. Both determine total use.' },
  { question: 'What does a rebound above 100% mean?', answers: ['Use rises above its original level.', 'Efficiency saves exactly half the resource.', 'Use returns exactly to its original level.'], correct: 0, why: 'The response used up all the expected saving and added resource use beyond the baseline.' },
  { question: 'Why does demand elasticity matter?', answers: ['It tells us whether machinery is more efficient.', 'It measures the size of the workforce.', 'It describes how strongly purchases respond to prices.'], correct: 2, why: 'A larger increase in purchases can bring back more of the resource initially saved.' },
  { question: 'How can unmet need contribute to rebound?', answers: ['Some previously excluded buyers may purchase the service when it becomes accessible.', 'Unmet need tells us exactly how much buyers will pay.', 'Every person with a need will become a customer.'], correct: 0, why: 'Unmet need indicates room for more activity. The realised response still depends on access, affordability and funding.' },
  { question: 'If AI fully substitutes for human work in a service, what can more sales of that same service do?', answers: ['They always restore the original jobs.', 'They raise hours for every worker.', 'They alone cannot restore the human hours the service no longer uses.'], correct: 2, why: 'More units multiplied by zero human hours per unit still gives zero. Related or new work may have different labour requirements.' },
];
