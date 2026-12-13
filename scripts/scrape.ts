import { createSql } from '../src/lib/scraper/db';
import { runScrape } from '../src/lib/scraper/run';

const sql = createSql();
try {
	const { articles, metrics } = await runScrape(sql);
	for (const m of metrics) console.log(`- ${m.publisher}: ${m.quantity}`);
	console.log(`Inserted ${articles.length} articles`);
} catch (e) {
	console.error(e);
	process.exitCode = 1;
} finally {
	await sql.end();
}
