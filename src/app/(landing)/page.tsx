import { ReactNode } from 'react';

import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Heading } from '@/components/ui/Heading';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen relative">
      <div className="fixed inset-0 w-full h-full -z-10">
        <div className="absolute inset-0 w-full h-full">
          <Image src="/background.jpg" alt="Background" fill className="object-cover" priority />
          {/* Overlay with different opacity for light/dark mode */}
          <div className="absolute inset-0 bg-black/30 dark:bg-black/50"></div>
        </div>
      </div>

      {/* Content */}
      <section className="relative py-20 md:py-32">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                Your Cozy Digital Journal & Task Manager
              </h1>
              <p className="text-xl text-gray-100 mb-8 max-w-xl mx-auto md:mx-0">
                Capture your thoughts, track your mood, and organize your tasks in one peaceful
                space designed for mindfulness and productivity.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link href="/register">
                  <Button variant="primary" className="text-lg px-8 py-3 w-full sm:w-auto">
                    Get Started Free
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="text-lg px-8 py-3 w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/20"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="relative w-full max-w-lg mx-auto md:ml-auto md:mr-0">
                <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden border border-white/20">
                  <div className="p-4 border-b border-white/10 bg-white/5">
                    <h3 className="text-lg font-semibold text-white">Today's Journal</h3>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">😌</span>
                      <span className="text-sm py-1 px-3 rounded-full bg-white/10 text-white">
                        Calm
                      </span>
                    </div>
                    <p className="text-gray-100 mb-4">
                      Today was a peaceful day. I went for a morning walk and enjoyed the sunshine.
                      Taking these small moments for myself has made a big difference in my overall
                      well-being.
                    </p>
                    <div className="flex gap-2">
                      <span className="text-xs py-1 px-2 rounded-full bg-white/10 text-white">
                        gratitude
                      </span>
                      <span className="text-xs py-1 px-2 rounded-full bg-white/10 text-white">
                        nature
                      </span>
                      <span className="text-xs py-1 px-2 rounded-full bg-white/10 text-white">
                        self-care
                      </span>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-64 h-40 bg-white/10 backdrop-blur-md rounded-xl shadow-xl transform rotate-6 -z-10 border border-white/20"></div>
                <div className="absolute -bottom-3 -left-3 w-48 h-32 bg-white/5 backdrop-blur-md rounded-xl shadow-xl transform -rotate-3 -z-20 border border-white/20"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white dark:from-gray-950 to-transparent"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white via-gray-50 to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-900">
        <div className="container mx-auto px-4">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            What makes Journario special?
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              }
              title="Journal with Mood Tracking"
              description="Capture your daily thoughts, experiences, and reflections while tracking your emotional state over time."
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              }
              title="Thoughtful Task Management"
              description="Organize your tasks with priorities, due dates, and categories while keeping everything simple and focused."
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              }
              title="Smart Tagging System"
              description="Tag your entries and tasks to easily connect ideas, projects, and themes across your journal and to-do lists."
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
              title="Insightful Analytics"
              description="Gain valuable insights into your habits, moods, and productivity patterns over time with beautiful visualizations."
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
              title="Multilingual Support"
              description="Use Journario in your preferred language, with support for English, Finnish, and more languages coming soon."
            />

            <FeatureCard
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-gray-800 dark:text-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              }
              title="Cozy Dark Mode"
              description="Easy on your eyes with a beautiful dark mode that adapts to your system preferences for comfortable day and night use."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-gray-100 to-white dark:from-gray-900 dark:to-gray-950 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(114,116,89,0.08),transparent_50%)] dark:bg-[radial-gradient(circle_at_30%_50%,rgba(64,144,128,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-reddishBrown-light/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-gradient-to-br from-oceanBlue-light/20 to-transparent rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            How It Works
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blueGray-light to-blueGray-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-blueGray-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    1
                  </span>
                </div>
                {/* Decorative icon */}
                <div className="absolute -right-12 top-2 text-blueGray-dark/70 dark:text-blueGray-light/70 transform transition-all duration-500 group-hover:scale-110 group-hover:text-blueGray-dark/90 dark:group-hover:text-blueGray-light/90">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="currentColor"
                    viewBox="0 0 256 256"
                  >
                    <path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.83,40.31,185.71,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white transform transition-all duration-500 group-hover:translate-y-1">
                Sign Up for Free
              </h3>
              <p className="text-gray-700 dark:text-gray-300 transition-all duration-500 group-hover:text-gray-900 dark:group-hover:text-white">
                Start with our free plan or unlock unlimited features with Premium starting at
                €1/month. No credit card required for free plan.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-skyBlue-light to-skyBlue-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-skyBlue-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    2
                  </span>
                </div>
                {/* Decorative icon */}
                <div className="absolute -right-12 top-2 text-skyBlue-dark/70 dark:text-skyBlue-light/70 transform transition-all duration-500 group-hover:scale-110 group-hover:text-skyBlue-dark/90 dark:group-hover:text-skyBlue-light/90">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="currentColor"
                    viewBox="0 0 256 256"
                  >
                    <path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM184,96a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,96Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,128Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,160Z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white transform transition-all duration-500 group-hover:translate-y-1">
                Journal and Organize
              </h3>
              <p className="text-gray-700 dark:text-gray-300 transition-all duration-500 group-hover:text-gray-900 dark:group-hover:text-white">
                Start adding journal entries and tasks. Use tags to keep everything organized and
                connected.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center group relative">
              <div className="relative">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-mintGreen-light to-mintGreen-dark flex items-center justify-center text-white text-5xl font-bold mb-8 shadow-lg shadow-mintGreen-dark/30 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <div className="absolute inset-0 rounded-3xl bg-white/20 backdrop-blur-sm"></div>
                  <span className="relative transform transition-transform duration-500 group-hover:-rotate-3">
                    3
                  </span>
                </div>
                {/* Decorative icon */}
                <div className="absolute -right-12 top-2 text-mintGreen-dark/70 dark:text-mintGreen-light/70 transform transition-all duration-500 group-hover:scale-110 group-hover:text-mintGreen-dark/90 dark:group-hover:text-mintGreen-light/90">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="currentColor"
                    viewBox="0 0 256 256"
                  >
                    <path d="M224,56V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Zm-16,8H48V192H208ZM80,160a8,8,0,0,0,8-8V104a8,8,0,0,0-16,0v48A8,8,0,0,0,80,160Zm48,0a8,8,0,0,0,8-8V88a8,8,0,0,0-16,0v64A8,8,0,0,0,128,160Zm48,0a8,8,0,0,0,8-8V120a8,8,0,0,0-16,0v32A8,8,0,0,0,176,160Z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white transform transition-all duration-500 group-hover:translate-y-1">
                Reflect and Improve
              </h3>
              <p className="text-gray-700 dark:text-gray-300 transition-all duration-500 group-hover:text-gray-900 dark:group-hover:text-white">
                Use the analytics to discover patterns in your moods and productivity, helping you
                make positive changes.
              </p>
            </div>
          </div>

          {/* Get Started Button */}
          <div className="mt-16 text-center">
            <Link href="/register">
              <Button
                variant="primary"
                size="lg"
                className="px-12 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform transition-all duration-500 hover:-translate-y-1"
              >
                Get Started Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(114,116,89,0.08),transparent_50%)] dark:bg-[radial-gradient(circle_at_70%_50%,rgba(64,144,128,0.1),transparent_50%)]"></div>
        <div className="container mx-auto px-4 relative z-10">
          <Heading as="h2" size="3xl" className="text-center mb-16 text-gray-900 dark:text-white">
            What Our Users Say
          </Heading>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <TestimonialCard
              quote="Journario has transformed how I reflect on my days. The mood tracking feature helped me identify patterns I never noticed before."
              author="Emma L."
              title="Daily Journaler"
            />

            <TestimonialCard
              quote="As someone who loves organization, the tagging system is perfect for connecting my thoughts and tasks. Everything feels so integrated."
              author="Michael T."
              title="Project Manager"
            />

            <TestimonialCard
              quote="The clean, distraction-free interface makes it a joy to write. This is the first journal app I've actually stuck with consistently."
              author="Sarah K."
              title="Writer"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-oceanBlue-dark to-oceanBlue-darker relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Ready to start your journaling journey?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-200">
            Join thousands of users who are improving their mindfulness and productivity with
            Journario.
          </p>
          <Link href="/register">
            <Button
              variant="primary"
              className="text-lg px-12 py-4 rounded-xl transform transition-transform hover:scale-105 duration-300"
            >
              Get Started Free
            </Button>
          </Link>
          <p className="mt-6 text-sm text-gray-300">
            No credit card required. Free plan available forever.
          </p>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white/80 dark:bg-gray-900/50 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-gray-200/50 dark:border-gray-800/50 transition-all duration-300 hover:shadow-xl hover:border-purpleMauve-light/30 group">
      <div className="text-gray-900 dark:text-gray-100 mb-6 transform transition-transform group-hover:scale-110 duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300">{description}</p>
    </div>
  );
}

function TestimonialCard({
  quote,
  author,
  title,
}: {
  quote: string;
  author: string;
  title: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-gray-200 dark:border-gray-800 transition-all duration-300 hover:shadow-xl hover:border-softBronze-light/50">
      <svg
        className="h-8 w-8 text-gray-900 dark:text-gray-100 mb-6"
        fill="currentColor"
        viewBox="0 0 32 32"
      >
        <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
      </svg>
      <p className="text-gray-800 dark:text-gray-100 mb-8 text-lg leading-relaxed">{quote}</p>
      <div className="flex items-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 dark:from-gray-600 dark:to-gray-800 flex items-center justify-center text-white text-xl font-medium shadow-lg">
          {author.charAt(0)}
        </div>
        <div className="ml-4">
          <h4 className="font-semibold text-gray-900 dark:text-white">{author}</h4>
          <p className="text-gray-600 dark:text-gray-400">{title}</p>
        </div>
      </div>
    </div>
  );
}
