import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { ScrapeResult } from '../types';

/**
 * Sanitize a URL to be used as a filename
 */
const getFilenameFromUrl = (urlStr: string, index: number): string => {
  try {
    const url = new URL(urlStr);
    const hostname = url.hostname.replace(/^www\./, '');
    const pathname = url.pathname.replace(/[^a-zA-Z0-9-_]/g, '_');
    
    let name = `${hostname}${pathname}`;
    // Remove trailing underscores
    name = name.replace(/_+$/, '');
    
    // If name is too short (just domain), it's fine.
    // Ensure we don't have empty names
    if (name.length === 0) return `page_${index + 1}`;
    
    // Limit length
    if (name.length > 50) name = name.substring(0, 50);

    return name;
  } catch (e) {
    return `page_${index + 1}`;
  }
};

/**
 * Bundles scraping results into a ZIP file and triggers download
 */
export const downloadAsZip = async (results: ScrapeResult[]) => {
  const zip = new JSZip();
  const folder = zip.folder("scraped_html");

  results.forEach((result, index) => {
    const filename = getFilenameFromUrl(result.url, index);
    const safeName = `${filename}.html`;
    
    // Add content to zip
    // If request failed/empty, we write a comment
    const fileContent = result.content || `<!-- Failed to scrape ${result.url} -->`;
    
    if (folder) {
      folder.file(safeName, fileContent);
    }
  });

  const content = await zip.generateAsync({ type: 'blob' });
  
  // FileSaver on esm.sh exports the function as default, or sometimes as a property.
  // We handle both cases to be safe.
  const save = (FileSaver as any).saveAs || FileSaver;
  save(content, `scraped_pages_${Date.now()}.zip`);
};