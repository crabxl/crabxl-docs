import type { APIRoute, GetStaticPaths } from 'astro';
import { docsLlms } from '@/lib/source';

export const prerender = true;

export const getStaticPaths = (async () => {
  const paths: { params: { path: string } }[] = [];
  for (const path of await docsLlms.files())
    paths.push({ params: { path: decodeURI(path.slice(1)) } });
  return paths;
}) satisfies GetStaticPaths;

// The page index alone says nothing about speed, memory or stability
const summary = `> CrabXL is a fast, low-memory Excel (XLSX) library for Python and Rust. Full facts, comparison and benchmark tables: https://crabxl.com/llms.txt
>
> - Reading 1,000,001 rows (210 MiB file) peaks at 165 MiB and takes 13.9 s. fastexcel needs 2,659 MiB and 17.2 s, WolfXL 802 MiB and 22.1 s.
> - The same openpyxl code runs 3.7 to 4.0 times as fast as on openpyxl with 50 to 62% less memory (10,000 rows).
> - crabxl-openpyxl keeps the public API of openpyxl 3.1.5 in every release. Only the native crabxl API and the Rust crate can change in a minor version before 1.0.

`;

export const GET: APIRoute = async ({ params }) => {
  const response = (await docsLlms.serve(`/${params.path}`))!;
  if (!/^llms(-full)?[.]txt$/.test(params.path!)) return response;
  return new Response(summary + (await response.text()), response);
};
