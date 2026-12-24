// Everything about the Ollie: the fields used in the trick lists, plus the trick page content.
// Every field after `note` is optional: leave one out and that section of the trick page is hidden.

const ollie = {
    name: 'Ollie',
    level: 'Beginner',
    stance: 'Regular',
    learnTime: '1–4 weeks',
    note: 'The fundamental building block of skateboarding. By snapping the tail and sliding your front foot forward, you can lift the board and yourself into the air without using your hands.',

    image: '/images/site/Hero-Image-6.jpg',
    complexity: 1,
    teach: { /* summary, points, source — as before */ },
    steps: [ /* … */ ],
    mistakes: [ /* … */ ],
    videos: [ /* … */ ],
    faq: [ /* … */ ],
}

export default ollie