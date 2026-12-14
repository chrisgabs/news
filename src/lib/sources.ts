export interface Source {
	name: string;
	url: string;
	feedUrl: string;
	description: string;
}

export const sources: readonly Source[] = [
	{
		name: 'NoypiGeeks',
		url: 'https://www.noypigeeks.com',
		feedUrl: 'https://www.noypigeeks.com/feed/',
		description: 'Philippine tech news, gadgets and reviews.'
	},
	{
		name: 'Inquirer Technology',
		url: 'https://technology.inquirer.net',
		feedUrl: 'https://technology.inquirer.net/feed',
		description: 'Technology section of the Philippine Daily Inquirer.'
	},
	{
		name: 'GMA News Online SciTech',
		url: 'https://www.gmanetwork.com/news/scitech/science/',
		feedUrl: 'https://data.gmanetwork.com/gno/rss/scitech/science/feed.xml',
		description: 'Science and research stories from GMA News Online.'
	}
];

export const sourcesNote = 'Every article links back to the original publisher.';
