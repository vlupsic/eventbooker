import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicApi } from '../../services/public';
import EventCard from '../../components/common/EventCard.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = (searchParams.get('q') || '').trim();
  const tagParam = (searchParams.get('tag') || '').trim();
  const pageParam = Number(searchParams.get('page') || 1);

  const [result, setResult] = useState({
    items: [],
    totalPages: 1,
    total: 0,
    page: 1,
    limit: 10,
    loading: false,
  });

  useEffect(() => {
    if (!qParam && !tagParam) {
      setResult((prev) => ({
        ...prev,
        items: [],
        totalPages: 1,
        total: 0,
        page: 1,
        loading: false,
      }));
      return;
    }

    let cancelled = false;
    setResult((prev) => ({ ...prev, loading: true }));

    publicApi
      .search({ q: qParam, tag: tagParam, page: pageParam, limit: result.limit })
      .then((r) => {
        if (cancelled) return;
        const items = r?.items || r?.data || [];
        const totalPages =
          r?.totalPages ??
          r?.meta?.pageCount ??
          (r?.total != null && result.limit
            ? Math.max(1, Math.ceil(Number(r.total) / Number(result.limit)))
            : 1);
        const total = r?.total ?? r?.meta?.total ?? items.length ?? 0;
        const page = r?.page ?? r?.meta?.page ?? pageParam ?? 1;

        setResult((prev) => ({
          ...prev,
          items,
          totalPages,
          total,
          page,
          loading: false,
        }));
      })
      .catch(() => {
        if (cancelled) return;
        setResult((prev) => ({ ...prev, loading: false }));
      });

    return () => {
      cancelled = true;
    };
  }, [qParam, tagParam, pageParam]);

  const onChangePage = (p) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (qParam) next.set('q', qParam); else next.delete('q');
      if (tagParam) next.set('tag', tagParam); else next.delete('tag');
      next.set('page', String(p));
      return next;
    });
  };

  const hasQuery = !!qParam || !!tagParam;

  return (
    <div className="container mx-auto px-4 py-6">

      {!hasQuery ? (
        <div className="text-gray-600">
          Unesite pojam u pretrazi gore kako biste videli rezultate.
        </div>
      ) : result.loading ? (
        <div className="text-gray-600">Učitavanje...</div>
      ) : (
        <>
          <h1 className="mb-4 text-xl font-semibold">
            {qParam && <>Rezultati za: “{qParam}”</>}
            {tagParam && <>{qParam ? ' i ' : ''}tag: “{tagParam}”</>}
          </h1>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.length === 0 ? (
              <div className="col-span-full text-gray-500">
                Nema rezultata.
              </div>
            ) : (
              result.items.map((ev) => <EventCard key={ev.id} event={ev} />)
            )}
          </div>

          {result.totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                onChange={onChangePage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;