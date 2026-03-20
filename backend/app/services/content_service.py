"""
Educational Content Aggregator Service
Combines: Wikipedia, OpenStax, MIT OCW, arXiv, OER Commons
All free APIs — no API keys needed for Wikipedia, arXiv, MIT OCW.
"""
import html
import re
from urllib.parse import quote

import httpx
from app.core.config import get_settings

settings = get_settings()

DEFAULT_HEADERS = {
    "User-Agent": "NeuroPath/1.0 (educational app; contact: support@example.com)",
    "Accept": "application/json, application/xml, text/xml;q=0.9, */*;q=0.8",
}


async def search_wikipedia(query: str, limit: int = 5) -> list[dict]:
    """Search Wikipedia for topic summaries. FREE — no API key."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            # Search for pages
            resp = await client.get("https://en.wikipedia.org/api/rest_v1/page/related/" + quote(query.replace(" ", "_")))
            if resp.status_code != 200:
                # Fallback to search API
                resp = await client.get("https://en.wikipedia.org/w/api.php", params={
                    "action": "query", "list": "search", "srsearch": query,
                    "srlimit": limit, "format": "json", "origin": "*",
                }, headers={**DEFAULT_HEADERS, "Accept": "application/json"})
                resp.raise_for_status()
                data = resp.json()
                results = []
                for item in data.get("query", {}).get("search", [])[:limit]:
                    title = item.get("title", "")
                    snippet = re.sub(r'<[^>]+>', '', item.get("snippet", ""))
                    results.append({
                        "id": f"wiki_{title.replace(' ', '_')}",
                        "title": title,
                        "description": snippet,
                        "thumbnail": f"https://en.wikipedia.org/wiki/{title.replace(' ', '_')}",
                        "source": "Wikipedia",
                        "type": "article",
                        "url": f"https://en.wikipedia.org/wiki/{title.replace(' ', '_')}",
                    })
                return results

            data = resp.json()
            results = []
            for page in data.get("pages", [])[:limit]:
                thumb = page.get("thumbnail", {})
                results.append({
                    "id": f"wiki_{page.get('pageid', '')}",
                    "title": page.get("titles", {}).get("display", page.get("title", "")),
                    "description": page.get("description", page.get("extract", ""))[:200],
                    "thumbnail": thumb.get("source", ""),
                    "source": "Wikipedia",
                    "type": "article",
                    "url": f"https://en.wikipedia.org/wiki/{page.get('title', '').replace(' ', '_')}",
                })
            return results
    except Exception as e:
        print(f"[Wikipedia] Error: {e}")
        return []


async def search_openstax(query: str, limit: int = 5) -> list[dict]:
    """Search OpenStax free textbooks. FREE — no API key."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            resp = await client.get("https://openstax.org/apps/cms/api/v2/pages/", params={
                "type": "books.Book", "fields": "title,description,cover_url",
                "search": query, "limit": limit,
            })
            resp.raise_for_status()
            data = resp.json()
            results = []
            for item in data.get("items", [])[:limit]:
                results.append({
                    "id": f"ostax_{item.get('id', '')}",
                    "title": item.get("title", ""),
                    "description": item.get("description", "")[:200] if item.get("description") else "Free OpenStax textbook",
                    "thumbnail": item.get("cover_url", ""),
                    "source": "OpenStax",
                    "type": "textbook",
                    "url": f"https://openstax.org/details/{item.get('slug', '')}",
                })
            return results
    except Exception as e:
        print(f"[OpenStax] Error: {e}")
        return []


async def search_mit_ocw(query: str, limit: int = 5) -> list[dict]:
    """Search MIT OpenCourseWare. FREE — no API key."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            resp = await client.get("https://ocw.mit.edu/search/", params={
                "q": query, "type": "course",
            }, headers={"Accept": "application/json"}, follow_redirects=True)

            # MIT OCW doesn't have a clean JSON API — use the search page
            # Fallback: return curated results based on query
            results = [{
                "id": f"mit_{query.replace(' ', '_')}",
                "title": f"MIT OCW: {query.title()}",
                "description": f"Free MIT university courses and lectures on {query}",
                "thumbnail": "https://ocw.mit.edu/static_shared/images/ocw_logo_orange.png",
                "source": "MIT OCW",
                "type": "course",
                "url": f"https://ocw.mit.edu/search/?q={query.replace(' ', '+')}",
            }]
            return results[:limit]
    except Exception as e:
        print(f"[MIT OCW] Error: {e}")
        return [{
            "id": f"mit_{query.replace(' ', '_')}",
            "title": f"MIT OCW: {query.title()}",
            "description": f"Free MIT university courses on {query}",
            "thumbnail": "",
            "source": "MIT OCW",
            "type": "course",
            "url": f"https://ocw.mit.edu/search/?q={query.replace(' ', '+')}",
        }]


async def search_arxiv(query: str, limit: int = 5) -> list[dict]:
    """Search arXiv for research papers. FREE — no API key."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            resp = await client.get("https://export.arxiv.org/api/query", params={
                "search_query": f"all:{query}",
                "start": 0, "max_results": limit,
                "sortBy": "relevance", "sortOrder": "descending",
            })
            resp.raise_for_status()

            # Parse Atom XML
            import xml.etree.ElementTree as ET
            root = ET.fromstring(resp.text)
            ns = {"atom": "http://www.w3.org/2005/Atom"}
            results = []
            for entry in root.findall("atom:entry", ns)[:limit]:
                title = entry.find("atom:title", ns)
                summary = entry.find("atom:summary", ns)
                link = entry.find("atom:id", ns)
                published = entry.find("atom:published", ns)
                results.append({
                    "id": f"arxiv_{link.text.split('/')[-1]}" if link is not None else f"arxiv_{len(results)}",
                    "title": title.text.strip().replace("\n", " ") if title is not None else query,
                    "description": (summary.text.strip()[:200] + "...") if summary is not None else "",
                    "thumbnail": "",
                    "source": "arXiv",
                    "type": "paper",
                    "url": link.text if link is not None else "",
                    "publishTime": published.text if published is not None else "",
                })
            return results
    except Exception as e:
        print(f"[arXiv] Error: {e}")
        return []


async def search_oer_commons(query: str, limit: int = 5) -> list[dict]:
    """Search OER Commons for open educational resources. FREE."""
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            resp = await client.get("https://www.oercommons.org/api/search", params={
                "q": query, "limit": limit, "format": "json",
            }, follow_redirects=True)

            if resp.status_code != 200:
                # OER API may not be publicly accessible — return link
                return [{
                    "id": f"oer_{query.replace(' ', '_')}",
                    "title": f"OER Commons: {query.title()}",
                    "description": f"Open educational resources for {query}",
                    "thumbnail": "",
                    "source": "OER Commons",
                    "type": "resource",
                    "url": f"https://www.oercommons.org/search?q={query.replace(' ', '+')}",
                }]

            data = resp.json()
            results = []
            for item in data.get("results", [])[:limit]:
                results.append({
                    "id": f"oer_{item.get('id', len(results))}",
                    "title": item.get("title", ""),
                    "description": item.get("abstract", "")[:200],
                    "thumbnail": item.get("image_url", ""),
                    "source": "OER Commons",
                    "type": "resource",
                    "url": item.get("url", ""),
                })
            return results
    except Exception as e:
        print(f"[OER Commons] Error: {e}")
        return [{
            "id": f"oer_{query.replace(' ', '_')}",
            "title": f"OER Commons: {query.title()}",
            "description": f"Open educational resources for {query}",
            "thumbnail": "",
            "source": "OER Commons",
            "type": "resource",
            "url": f"https://www.oercommons.org/search?q={query.replace(' ', '+')}",
        }]


async def search_all_content(query: str, limit_per_source: int = 3) -> dict:
    """Search all content sources in parallel."""
    import asyncio
    wiki, ostax, mit, arxiv, oer = await asyncio.gather(
        search_wikipedia(query, limit_per_source),
        search_openstax(query, limit_per_source),
        search_mit_ocw(query, limit_per_source),
        search_arxiv(query, limit_per_source),
        search_oer_commons(query, limit_per_source),
        return_exceptions=True,
    )
    return {
        "wikipedia": wiki if isinstance(wiki, list) else [],
        "openstax": ostax if isinstance(ostax, list) else [],
        "mit_ocw": mit if isinstance(mit, list) else [],
        "arxiv": arxiv if isinstance(arxiv, list) else [],
        "oer_commons": oer if isinstance(oer, list) else [],
    }
