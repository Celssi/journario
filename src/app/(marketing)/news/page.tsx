import { Newspaper } from 'lucide-react';

import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';

export const metadata = {
  title: 'News - Journario',
  description: 'Latest updates and news about Journario',
};

export default function NewsPage() {
  return (
    <>
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-4 mb-8">
            <div className="flex items-center gap-3">
              <Newspaper className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                Latest News
              </h1>
            </div>
            <h2 className="text-2xl text-gray-600 dark:text-gray-300">
              Stay updated with the latest features and improvements
            </h2>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          <NewsItem
            title="✨ Introducing Journario: Your New Digital Companion"
            date="March 25, 2024"
          >
            <Text>
              🎉 Today, we're thrilled to announce the official launch of Journario, a thoughtfully
              crafted platform that combines personal journaling with intuitive task management.
              Born from the belief that self-reflection and productivity go hand in hand, Journario
              offers a unique space where you can both document your thoughts and organize your
              daily life. Our platform features seamless integration between journal entries and
              tasks, a clean and minimalist interface, smart organization with tagging, robust
              privacy controls, and cross-platform access for when inspiration strikes.
            </Text>

            <Text>
              🎨 We've designed Journario with a focus on creating a cozy, distraction-free
              environment where you can reflect, plan, and grow. The interface is intentionally
              simple yet powerful, providing all the tools you need without overwhelming you with
              unnecessary features. Available in both free and Premium tiers, Journario ensures that
              essential journaling and task management capabilities are accessible to everyone,
              while offering advanced organization tools and additional storage for those who need
              more.
            </Text>

            <Text>
              🚀 This launch marks the beginning of our journey together. We're committed to growing
              and evolving Journario based on your needs and feedback, while staying true to our
              core mission: helping you maintain a meaningful personal journal while keeping your
              daily life organized. We invite you to start your journey with Journario today and
              experience a new way of journaling and task management that works in harmony with your
              life.
            </Text>
          </NewsItem>
        </div>
      </div>
    </>
  );
}

interface NewsItemProps {
  title: string;
  date: string;
  children: ReactNode;
}

function NewsItem({ title, date, children }: NewsItemProps) {
  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
            {title}
          </h2>
          <span className="text-sm text-gray-500 mt-1 md:mt-0">{date}</span>
        </div>
        <div>{children}</div>
      </CardContent>
    </Card>
  );
}
