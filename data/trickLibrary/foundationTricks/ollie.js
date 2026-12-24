// Everything about the Ollie: the fields used in the trick lists, plus the trick page content.
// Every field after `note` is optional: leave one out and that section of the trick page is hidden.

const ollie = {
    name: 'Ollie',
    level: 'Beginner',
    stance: 'Regular',
    learnTime: '1–4 weeks',
    note: 'The fundamental building block of skateboarding. By snapping the tail and sliding your front foot forward, you can lift the board and yourself into the air without using your hands.',

    // Big photo next to the spec card
    image: '/images/site/Hero-Image-6.jpg',

    // 1 (simple) to 5 (very complex): the dots on the spec card
    complexity: 1,

    // What the top tutorials agree on
    teach: {
        summary:
            'The top Ollie tutorials agree it is one fluid motion, not separate steps: load down, snap the tail, and drag your front foot up to level the board. Most stress that you jump off your back foot (the tail clicks the ground, the foot does not push it) and that staying centered with square shoulders is what keeps the board under you.',
        points: [
            'Back foot on the ball of your foot, centered on the tail; front foot near the front bolts.',
            'Snap the tail down hard with your ankle and toes while you jump off your back foot.',
            'Drag the outside of your front foot up to the nose to level the board, never push down.',
            'Squat to load power before you pop, and keep your shoulders square and centered.',
            'Suck your knees up toward your chest at the peak, then extend to land over the bolts.',
            'Match pop and front-foot drag evenly to avoid a rocket (nose-up) or bone (nose-down) ollie.',
            'Drill the pop and the drag separately, then combine the timing into one motion.',
            'Get comfortable rolling first; practice stationary (grass/carpet) or holding a rail before rolling ollies.',
        ],
        source: 'Synthesized from the top video tutorials',
    },

    // Step-by-step instructions, in order
    steps: [
        { title: 'Set your feet', text: 'Back foot on the tail with the ball of your foot near the edge. Front foot just behind the front bolts, angled slightly.' },
        { title: 'Crouch', text: 'Bend your knees and keep your weight centred over the board, shoulders square.' },
        { title: 'Pop', text: 'Snap the tail down hard with your back foot as you jump straight up off it.' },
        { title: 'Slide', text: 'As the board rises, drag the outside of your front foot up towards the nose to level it out.' },
        { title: 'Lift your knees', text: 'Pull both knees up so the board can rise with you.' },
        { title: 'Land', text: 'Push your feet back down over the bolts and bend your knees to absorb the landing.' },
    ],

    // Common mistakes: what happens, why, and how to fix it
    mistakes: [
        {
            title: 'Crooked landing',
            what: 'The board rotates slightly and you land at an angle.',
            why: 'Your front foot is dragging off-center, or your shoulders are rotating.',
            fix: 'Keep your shoulders square to the board throughout. Practice looking straight down at the board.',
        },
        {
            title: 'No height',
            what: 'The board barely leaves the ground.',
            why: "Weak tail snap, or snapping and jumping aren't synchronized.",
            fix: 'Practice the pop motion alone — just snap the tail rhythmically without jumping to build muscle memory.',
        },
        {
            title: 'Board shooting forward',
            what: 'The board fires out in front of you on landing.',
            why: 'You jumped backward instead of straight up, or your weight shifted back during the pop.',
            fix: 'Spot a target on the ground and aim to land on the same spot you took off from.',
        },
    ],

    // YouTube tutorials. Paste each video's ID (the part after "watch?v=") into youtubeId.
    // Without an ID the card links to a YouTube search for the title instead.
    videos: [
        { youtubeId: '', title: 'The Easiest Way to Ollie', channel: 'Skate IQ', duration: '22:53' },
        { youtubeId: '', title: 'How To Ollie In Under 4 Minutes', channel: 'CCS', duration: '3:34' },
        { youtubeId: '', title: '20 years Teaching: HOW TO OLLIE, EASIEST WAY, Higher/Longer, Safety, Timing, Pro Tips, Overcome Fear', channel: 'Skatepark Lessons', duration: '5:32' },
    ],

    // Questions and answers
    faq: [
        { question: 'How long does it take to learn an ollie?', answer: 'Most people land their first ollie within one to four weeks of regular practice. Stationary ollies come first; rolling ones take a little longer.' },
        { question: 'Should I learn it stationary or rolling?', answer: 'Start stationary on grass or carpet so the board can\'t roll away, then move to slow rolling ollies once the pop and slide feel natural.' },
        { question: 'Why does my board stay on the ground?', answer: 'Usually the pop and the jump are out of time, or the front foot isn\'t sliding up. Drill the pop on its own, then add the slide.' },
    ],
}

export default ollie
