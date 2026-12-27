// hooks/useQuranData.ts
import {useState, useEffect} from 'react';
import axios from 'axios';
import {Page} from '../types/QuranTypes';

const LOCAL_HOST = '10.37.184.103';
const API_URL = `http://${LOCAL_HOST}:3000/api`;
const TOTAL_PAGES = 604;

export function useQuranData() {
  const [pages, setPages] = useState<Page[]>([]);
  const [surahInfo, setSurahInfo] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async (pageNumber: number): Promise<Page | null> => {
      try {
        const res = await axios.get<Page>(`${API_URL}/page/${pageNumber}`);
        return res.data;
      } catch (err) {
        console.error(`Failed to load page ${pageNumber}`, err);
        return null;
      }
    };

    const loadData = async () => {
      try {
        const surahRes = await axios.get(`${API_URL}/surah-info`);
        setSurahInfo(surahRes.data);

        // Chargement initial rapide (10 pages)
        const initialLoadCount = 10;
        const loadedPages: Page[] = [];

        for (let i = 1; i <= initialLoadCount; i++) {
          const data = await fetchPage(i);
          if (data) loadedPages.push(data);
        }

        setPages(loadedPages);
        setLoading(false);

        // Chargement des pages restantes en tâche de fond
        for (let i = initialLoadCount + 1; i <= TOTAL_PAGES; i++) {
          const data = await fetchPage(i);
          if (data) setPages(prev => [...prev, data]);
        }
      } catch (err) {
        console.error('Failed to load initial data', err);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return {pages, surahInfo, loading, setPages};
}