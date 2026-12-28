import Link from 'next/link';
import { REGIONS, formatDate, postPath, type Post } from '@/lib/blog';

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={postPath(post)} className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition duration-150 hover:border-slate-300 hover:shadow-lift">
      <span className="text-sm text-slate-600">{post.category} · {post.regions.map((r) => REGIONS[r]).join(', ')}</span>
      <span className="mt-2 block text-lg leading-snug font-semibold tracking-tight">{post.title}</span>
      <span className="mt-2 block text-sm leading-6 text-slate-600">{post.excerpt}</span>
      <span className="mt-auto block pt-4 text-sm text-slate-600">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {post.readingTime} min de lecture
      </span>
    </Link>
  );
}
