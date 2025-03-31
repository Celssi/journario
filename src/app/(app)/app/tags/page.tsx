'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { TagStore } from '@/stores';

export default observer(function TagsPage() {
  const [user] = useAuthState(auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    if (user) {
      TagStore.fetchTags();
    }
  }, [user]);

  const startRenameTag = (tagName: string) => {
    TagStore.startEditingTag(tagName);
  };

  const cancelRenameTag = () => {
    TagStore.cancelEditingTag();
  };

  const saveRenameTag = async () => {
    await TagStore.renameTag();
  };

  const createNewTag = async () => {
    if (await TagStore.createTag(newTagName)) {
      setNewTagName('');
      TagStore.setIsCreating(false);
    }
  };

  const deleteTag = async (tagName: string) => {
    if (!window.confirm(t('app.tags.deleteConfirm'))) {
      return;
    }

    await TagStore.deleteTag(tagName);
  };

  const filteredTags = TagStore.getFilteredTags(searchQuery);

  if (TagStore.loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-amber-400 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          {t('app.tags.title')}
        </h1>
        <Button
          variant="primary"
          className="flex items-center gap-2 bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
          onClick={() => TagStore.setIsCreating(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('app.tags.newTag')}
        </Button>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              placeholder={t('app.tags.search.placeholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
            />
          </div>
        </div>

        {TagStore.isCreating && (
          <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border border-indigo-100/20 dark:border-indigo-700/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-medium text-indigo-700 dark:text-indigo-200">
                {t('app.tags.newTag')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  type="text"
                  placeholder={t('app.tags.newTagPlaceholder')}
                  value={newTagName}
                  onChange={e => setNewTagName(e.target.value)}
                  className="flex-1 bg-white/90 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20 text-indigo-800 dark:text-indigo-200 placeholder-indigo-600/70 dark:placeholder-indigo-300/50"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={createNewTag}
                    disabled={!newTagName.trim()}
                    className="bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-200/10 dark:hover:bg-indigo-200/20 text-indigo-700 dark:text-indigo-200 px-6"
                  >
                    {t('app.tags.create')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => TagStore.setIsCreating(false)}
                    className="border-indigo-200 hover:border-indigo-300 text-indigo-700 dark:text-indigo-200"
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {TagStore.error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-200 p-4 rounded-lg">
            {TagStore.error}
          </div>
        )}

        {filteredTags.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">{t('app.tags.search.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTags.map(tag => (
              <Card
                key={tag.name}
                className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border border-indigo-100/20 dark:border-indigo-700/20"
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {TagStore.editingTag?.original === tag.name ? (
                        <Input
                          type="text"
                          value={TagStore.editingTag.new}
                          onChange={e => TagStore.updateEditingTagName(e.target.value)}
                          className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-violet-500 dark:focus:border-violet-500 text-gray-800 dark:text-gray-100 placeholder-gray-700 dark:placeholder-gray-400"
                        />
                      ) : (
                        <h3 className="text-base font-medium text-indigo-700 dark:text-indigo-200 truncate">
                          {tag.name}
                        </h3>
                      )}
                      {TagStore.editingTag?.original !== tag.name && (
                        <div className="text-xs text-indigo-600/70 dark:text-indigo-300/70 mt-0.5 space-x-2">
                          <span>{t('app.tags.usedIn.journal', { count: tag.usedIn.journal })}</span>
                          <span>·</span>
                          <span>{t('app.tags.usedIn.tasks', { count: tag.usedIn.tasks })}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {TagStore.editingTag?.original === tag.name ? (
                        <>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={saveRenameTag}
                            disabled={TagStore.isCreating}
                            className="h-7 px-2 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                          >
                            {t('common.save')}
                          </Button>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={cancelRenameTag}
                            className="h-7 px-2 text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                          >
                            {t('common.cancel')}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={() => startRenameTag(tag.name)}
                            className="h-10 w-10 text-indigo-500/70 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            <Pencil className="h-5 w-5" />
                          </Button>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={() => deleteTag(tag.name)}
                            disabled={TagStore.isCreating}
                            className="h-10 w-10 text-indigo-500/70 hover:text-rose-500 dark:text-indigo-400 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
