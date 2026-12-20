import { initAnalytics } from './analytics.js?v=2';

// Pages are plain HTML and read fine without JavaScript; this only adds analytics
// and, on the homepage, the latest writing.
initAnalytics();

const list = document.getElementById('writing-list');
if (list) {
    import('./writing.js?v=3').then(async ({ loadPosts, renderIndex }) => {
        const posts = await loadPosts();
        if (!posts.length) return; // nothing published: the section stays hidden
        renderIndex(list, posts.slice(0, 5));
        document.getElementById('writing-more').hidden = posts.length <= 5;
        document.getElementById('writing').hidden = false;
    }).catch((err) => console.error('Writing could not be loaded', err));
}

const journey = document.getElementById('journey');
if (journey) {
    import('./journey.js?v=3').then(({ initJourney }) => initJourney(journey));
}
