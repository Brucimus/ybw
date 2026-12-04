/**
 * Storage Layer for Bill Watanabe's Personal Website & Archives
 * Manages Stories, Photo Vault, LocalStorage persistence, and Export/Import.
 */

const STORAGE_KEYS = {
  STORIES: 'bill_watanabe_user_stories_v3',
  PHOTOS: 'bill_watanabe_photos_v2',
};

// Initial default photography vault (authentic archival photographs)
const DEFAULT_PHOTOS = [
  {
    id: 'photo_bill_watanabe',
    title: 'Bill Watanabe Portrait',
    year: '2008',
    location: 'Los Angeles, CA',
    caption: 'Bill Watanabe reflecting on decades of community organizing, social services, and oral history preservation in Little Tokyo.',
    url: 'images/picBill2008.jpg',
    tags: ['Portrait', 'Archives', 'Leadership'],
    dateAdded: '2026-10-16'
  },
  {
    id: 'photo_little_tokyo_historic',
    title: 'San Pedro Firm Building',
    year: 'Archival',
    location: 'Little Tokyo Historic District, Los Angeles',
    caption: 'The San Pedro Firm Building on Judge John Aiso Street—LTSC’s first affordable housing preservation project.',
    url: 'images/Photo5.jpeg',
    tags: ['Little Tokyo', 'LTSC', 'Housing'],
    dateAdded: '2026-10-16'
  },
  {
    id: 'photo_community_center',
    title: 'Casa Heiwa on Third Street',
    year: 'Archival',
    location: 'Little Tokyo, Los Angeles',
    caption: 'Casa Heiwa providing 100 units of affordable housing alongside on-site social services and a childcare center.',
    url: 'images/Photo6.jpeg',
    tags: ['LTSC', 'Casa Heiwa', 'Affordable Housing'],
    dateAdded: '2026-10-16'
  },
  {
    id: 'photo_community_garden',
    title: 'Union Center for the Arts',
    year: 'Archival',
    location: 'Judge John Aiso Street, Little Tokyo',
    caption: 'The historic Union Church transformed into the Union Center for the Arts, home to East West Players, Visual Communications, and LA Artcore.',
    url: 'images/Photo7.jpeg',
    tags: ['Arts', 'Preservation', 'Little Tokyo'],
    dateAdded: '2026-10-16'
  },
  {
    id: 'photo_festival_gathering',
    title: 'Little Tokyo Gymnasium March',
    year: '2000',
    location: 'First Street, Little Tokyo',
    caption: '500 community advocates marching through Little Tokyo to champion the building of a neighborhood gymnasium (Terasaki Budokan).',
    url: 'images/Photo11.jpg',
    tags: ['Community Organizing', 'Budokan', 'Rally'],
    dateAdded: '2026-10-16'
  }
];

class StoryArchiveStorage {
  constructor() {
    this.initStorage();
  }

  initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.PHOTOS)) {
      this.savePhotos(DEFAULT_PHOTOS);
    }
    const legacyStoriesKey = 'bill_watanabe_user_stories_v2';
    const legacyData = localStorage.getItem(legacyStoriesKey);
    if (legacyData !== null) {
      try {
        const parsed = JSON.parse(legacyData);
        const userCreated = Array.isArray(parsed)
          ? parsed.filter(s => s && typeof s.id === 'string' && s.id.startsWith('story-'))
          : [];
        if (!localStorage.getItem(STORAGE_KEYS.STORIES)) {
          this.saveStories(userCreated);
        }
      } catch (e) {
        if (!localStorage.getItem(STORAGE_KEYS.STORIES)) {
          this.saveStories([]);
        }
      }
      localStorage.removeItem(legacyStoriesKey);
    } else if (!localStorage.getItem(STORAGE_KEYS.STORIES)) {
      this.saveStories([]);
    }
  }

  getStaticArchiveStories() {
    const staticList = [];
    if (typeof MEMOIR_STORY !== 'undefined') staticList.push(MEMOIR_STORY);
    if (typeof AGAPE_STORY !== 'undefined') staticList.push(AGAPE_STORY);
    if (typeof RAFU_ARCHIVE_STORIES !== 'undefined' && Array.isArray(RAFU_ARCHIVE_STORIES)) {
      staticList.push(...RAFU_ARCHIVE_STORIES);
    }
    return staticList;
  }

  // Photo Vault methods
  getPhotos() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PHOTOS);
      return data ? JSON.parse(data) : DEFAULT_PHOTOS;
    } catch (e) {
      console.error('Error reading photos from localStorage', e);
      return DEFAULT_PHOTOS;
    }
  }

  getPhotoById(id) {
    const photos = this.getPhotos();
    return photos.find(p => p.id === id) || null;
  }

  savePhotos(photos) {
    try {
      localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photos));
    } catch (e) {
      console.error('Error saving photos to localStorage', e);
      throw e;
    }
  }

  addPhoto(photoData) {
    const photos = this.getPhotos();
    const newPhoto = {
      id: photoData.id || `photo_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: photoData.title || 'Untitled Photo',
      year: photoData.year || 'Unknown',
      location: photoData.location || '',
      caption: photoData.caption || '',
      url: photoData.url, // Base64 or URL
      tags: Array.isArray(photoData.tags) ? photoData.tags : (photoData.tags ? photoData.tags.split(',').map(t => t.trim()) : ['Community']),
      dateAdded: new Date().toISOString().split('T')[0]
    };
    photos.unshift(newPhoto);
    this.savePhotos(photos);
    return newPhoto;
  }

  deletePhoto(id) {
    let photos = this.getPhotos();
    photos = photos.filter(p => p.id !== id);
    this.savePhotos(photos);
    return true;
  }

  // Stories methods
  getStories() {
    const staticStories = this.getStaticArchiveStories();
    const staticIds = new Set(staticStories.map(s => s.id));
    let userStories = [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STORIES);
      if (data) userStories = JSON.parse(data);
    } catch (e) {
      console.error('Error reading stories from localStorage', e);
    }
    // Keep Memoir first, then user stories, then Agape & Rafu archives
    const customStories = userStories.filter(s => !staticIds.has(s.id));
    const memoir = staticStories.filter(s => typeof MEMOIR_STORY !== 'undefined' && s.id === MEMOIR_STORY.id);
    const otherArchives = staticStories.filter(s => typeof MEMOIR_STORY === 'undefined' || s.id !== MEMOIR_STORY.id);
    return [...memoir, ...customStories, ...otherArchives];
  }

  getStoryById(id) {
    const staticHit = this.getStaticArchiveStories().find(s => s.id === id);
    if (staticHit) return staticHit;
    const stories = this.getStories();
    return stories.find(s => s.id === id) || null;
  }

  saveStories(stories) {
    try {
      const staticIds = new Set(this.getStaticArchiveStories().map(s => s.id));
      const persistable = stories.filter(s => !staticIds.has(s.id));
      localStorage.setItem(STORAGE_KEYS.STORIES, JSON.stringify(persistable));
    } catch (e) {
      console.error('Error saving stories to localStorage', e);
      throw e;
    }
  }

  addStory(storyData) {
    const stories = this.getStories();

    // Estimate reading time from text content
    const totalWords = (storyData.paragraphs || []).join(' ').split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(1, Math.ceil(totalWords / 180));

    const newStory = {
      id: storyData.id || `story-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: storyData.title || 'Untitled Story',
      subtitle: storyData.subtitle || '',
      date: storyData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      category: storyData.category || 'Reflections & Heritage',
      author: storyData.author || 'Bill Watanabe',
      readTime: `${readMinutes} min read`,
      featuredImage: storyData.featuredImage || (storyData.sidePhotos && storyData.sidePhotos[0]?.url) || '',
      summary: storyData.summary || (storyData.paragraphs && storyData.paragraphs[0] ? storyData.paragraphs[0].slice(0, 160) + '...' : ''),
      paragraphs: Array.isArray(storyData.paragraphs) ? storyData.paragraphs : [],
      sidePhotos: Array.isArray(storyData.sidePhotos) ? storyData.sidePhotos : [],
      appendixPhotos: Array.isArray(storyData.appendixPhotos) ? storyData.appendixPhotos : []
    };

    stories.unshift(newStory);
    this.saveStories(stories);
    return newStory;
  }

  updateStory(id, updatedFields) {
    const stories = this.getStories();
    const index = stories.findIndex(s => s.id === id);
    if (index === -1) return null;

    stories[index] = { ...stories[index], ...updatedFields };
    this.saveStories(stories);
    return stories[index];
  }

  deleteStory(id) {
    let stories = this.getStories();
    stories = stories.filter(s => s.id !== id);
    this.saveStories(stories);
    return true;
  }

  // Backup & Restore
  exportArchiveJSON() {
    const exportObject = {
      exportedAt: new Date().toISOString(),
      source: 'Bill Watanabe Personal Website & Archives',
      stories: this.getStories(),
      photos: this.getPhotos()
    };
    return JSON.stringify(exportObject, null, 2);
  }

  importArchiveJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.stories && Array.isArray(parsed.stories)) {
        this.saveStories(parsed.stories);
      }
      if (parsed.photos && Array.isArray(parsed.photos)) {
        this.savePhotos(parsed.photos);
      }
      return true;
    } catch (e) {
      console.error('Failed to import archive JSON', e);
      return false;
    }
  }

  resetToDefaults() {
    this.savePhotos(DEFAULT_PHOTOS);
    this.saveStories([]);
  }
}

// Export singleton instance
window.storyArchiveStorage = new StoryArchiveStorage();
