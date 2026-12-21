// Client alias and inactive-client filtering.
// The checked-in reference HTML is a stub, so aliases come from the live Worker
// org names and the inactive set is seeded from HaloPSA `inactiveClients`.

export const inactiveClientNames = [
	'Anderson Design',
	'Ash Grove Fire Protection',
	'Barry County Emergency Services',
	'Big Smith Inc',
	'Carbyne',
	'Christian County Emergency Services',
	'Christian County MO',
	'City of Ozark',
	'Clever Police Department',
	'Conticorp Labs',
	'Country Club Veterinary Hospital',
	'Dade County Emergency Services',
	'Dynatek Labs',
	'GSC International',
	'Hotel Vandivort',
	'Jen Test',
	'Justice Jewelers',
	'Mark Krantz',
	'McCoy Auto Group',
	'Mellisa Putty',
	'Ozark Portable Buildings',
	'Premier Sportscars Co',
	'Smith Auto Transport',
	'Springfield Roofing Systems',
	'Springfield Yellow Cab Company',
	'Stone County Emergency Services',
	'Triad Graphics'
] as const;

/** Map normalized source names onto one display name. */
export const ORG_ALIASES: Record<string, string> = {
	'altec solutions group inc': 'Altec Solutions Group',
	'aptitude pt': 'Aptitude Physical Therapy',
	'battlefield fire': 'Battlefield Fire Protection District',
	'battlefield fire district': 'Battlefield Fire Protection District',
	'battlefield fire hq': 'Battlefield Fire Protection District',
	'battlefield fire st3': 'Battlefield Fire Protection District',
	'battlefield fire st4': 'Battlefield Fire Protection District',
	bcfo: 'BCFO TitleWorks',
	'bcfo titleworks': 'BCFO TitleWorks',
	'bcfo titleworks inc': 'BCFO TitleWorks',
	'bcfo-titleworks': 'BCFO TitleWorks',
	'bcfo dmv south': 'BCFO TitleWorks',
	'bcfo-tw-nixa': 'BCFO TitleWorks',
	'bcfo-tw-ozark': 'BCFO TitleWorks',
	'bcfo-tw-republic': 'BCFO TitleWorks',
	'new bcfo dmv name pending': 'BCFO TitleWorks',
	'cc health': 'Christian County Health Department',
	'christian county emergency services 911': 'Christian County Emergency Services',
	'city of rogersville': 'City of Rogersville',
	'ever frame steel llc': 'EverFrame Steel',
	'everframe steel': 'EverFrame Steel',
	'everframe steel llc': 'EverFrame Steel',
	'everframesteel com': 'EverFrame Steel',
	'fair grove': 'Fair Grove',
	'fair grove fire dept': 'Fair Grove Fire Dept',
	'fair grove pd': 'Fair Grove Police Department',
	'fair grove police department': 'Fair Grove Police Department',
	fncpa: 'Fritz, Nippes & Associates',
	'fritz nippes assoc': 'Fritz, Nippes & Associates',
	'fritz nippes associates': 'Fritz, Nippes & Associates',
	'fritz nippes associates llc': 'Fritz, Nippes & Associates',
	'g2 material': 'G2 Material Handling',
	'gold mechanical inc': 'Gold Mechanical',
	h4h: 'Habitat for Humanity',
	'habitat for humanity of springfield mo': 'Habitat for Humanity',
	'habitatspringfieldmo org': 'Habitat for Humanity',
	'krueger hvac': 'Krueger Heating-Air Conditioning-Geothermal',
	'logan rogersville fire': 'Logan-Rogersville Fire Protection District',
	'logan rogersville fire protection district': 'Logan-Rogersville Fire Protection District',
	'logan rogersville fire st6': 'Logan-Rogersville Fire Protection District',
	'logan rogersville st1': 'Logan-Rogersville Fire Protection District',
	'logan rogersville st5': 'Logan-Rogersville Fire Protection District',
	'magers enterprises': 'Magers',
	'magers lodgings inc': 'Magers',
	'magers management': 'Magers',
	'magers management company': 'Magers',
	'mccoy auto': 'McCoy Auto Group',
	'morelock builders associates': 'Morelock Builders',
	'ozarks transportation org': 'Ozarks Transportation Organization',
	'premier sports cars': 'Premier Sportscars Co',
	'schd galena': 'Stone County Health Department',
	'smart trans': 'SMART Transportation',
	'smart transportation division': 'SMART Transportation',
	'smart-td go-001': 'SMART Transportation',
	'smith transport': 'Smith Auto Transport',
	'springfield brew co': 'Springfield Brewing Company',
	'springfield brewing co': 'Springfield Brewing Company',
	'springfield brewing company': 'Springfield Brewing Company',
	'sbj daily events': 'Springfield Business Journal',
	'strafford fire': 'Strafford Fire',
	'strafford fire hq': 'Strafford Fire',
	'strafford fire new station': 'Strafford Fire',
	'strong path': 'Strong Path Financial',
	'strong path financial': 'Strong Path Financial',
	'strongpath financial': 'Strong Path Financial',
	'truck parts and supply co': 'Truck Parts and Supply',
	'thompson sales company': 'Thompson Sales',
	'wesley church springfield': 'Wesley United Methodist Church',
	'wesley united methodist': 'Wesley United Methodist Church',
	'yarbrough machine': 'Yarbrough Industries'
};

export function normalizeClientName(name: string): string {
	return name
		.trim()
		.toLowerCase()
		.replace(/&/g, ' ')
		.replace(/[^a-z0-9]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

const ALIAS_LOOKUP: Record<string, string> = Object.fromEntries(
	Object.entries(ORG_ALIASES).map(([alias, canonical]) => [normalizeClientName(alias), canonical])
);

export function canonicalClient(name?: string | null): string {
	const trimmed = name?.trim();
	if (!trimmed) return 'Unknown';
	const normalized = normalizeClientName(trimmed);
	return ALIAS_LOOKUP[normalized] ?? trimmed;
}

export function inactiveClientSet(extra: readonly string[] = []): Set<string> {
	const names = [...inactiveClientNames, ...extra];
	return new Set(names.map((name) => normalizeClientName(canonicalClient(name))));
}

export function isInactiveClient(name: string | undefined | null, inactive: Set<string>): boolean {
	if (!name?.trim()) return false;
	return inactive.has(normalizeClientName(canonicalClient(name)));
}
