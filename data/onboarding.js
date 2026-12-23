// Options and trick lists for the account sign up / login

// Step 1: LEARNING OPTIONS

export const LEARNING_OPTIONS = [
    { value: 'self', title: 'Just me', description: 'Learning at my own pace'},
    { value: 'returning', title: 'Returning / adult', description: 'Getting back on a board as an adult. '},
    { value: 'kid', title: 'For a kid', description: 'Helping a youngster learn to skate safely'}
]

export const LEVEL_OPTIONS = [
    { value: 'never', title: 'Never Skated', description: 'Brand new to skateboarding'},
    { value: 'beginner', title: 'Beginner', description: 'Got the basics down'},
    { value: 'intermediate', title: 'Intermediate', description: 'Beyond simple tricks, with a few years of experience '},
    { value: 'advanced', title: 'Advanced', description: 'Well versed in skating, looking to push your boundaries'},
    { value: 'expert', title: 'Expert', description: 'Beyond advanced, might learn something from you'},
]

export const TRICKS_BY_LEVEL = {
    never: [
        'Pushing', 'Foot Brake', 'Carving', 'Kickturn',
        'Tic-Tac', 'Riding Fakie', 'Manual', 'Drop In',
        'Rock to Fakie', 'Ollie', 'Powerslide', 'Caveman',
        'Riding Switch', 'Pop Shove-it', 'Frontside 180',
    ],
    beginner: [
        'Ollie', 'Manual', 'Kickturn',
        'Drop In', 'Pop Shove-it', 'Frontside 180',
        'Backside 180', 'Rock to Fakie', '50-50 Grind',
        'No Comply', 'Caveman', 'Power Slide',
        'Fakie Ollie', 'Boardslide', 'Nollie',
    ],
    intermediate: [
        'Kickflip', 'Heelflip', 'Frontside Shove-it',
        'Varial Kickflip', 'Nollie', 'Switch Ollie',
        '5-0 Grind', 'Boardslide', 'Noseslide',
        'Tailslide', 'Smith Grind', 'Backside 180 Ollie',
        'Nose Manual', 'Feeble Grind', 'Frontside 360',
    ],
    advanced: [
        'Tre Flip', 'Hardflip', 'Inward Heelflip',
        'Laser Flip', 'Varial Heelflip', 'Bigspin',
        'Nollie Kickflip', 'Switch Kickflip', 'Crooked Grind',
        'Blunt Slide', 'Nosegrind', 'Lipslide',
        'Frontside Flip', 'Backside Flip', 'Impossible',
    ],

    expert: [
        'Airwalk', 'Madonna', '360 Flip', 'Bigspin Flip', 
        'Kickflip Backside', 'McTwist', '900 (Two and a half spins)',
        'Hurricane Grind', 'Noseblunt slide', 'Backside smith Grind'
    ],
}

export const TRICKS_SHOWN = 12