// The example Lore game. Thistle Hollow is an invented town: every question, fact and source
// here is made up, so the engine can be tried without a real topic.
// The format is described in docs/QUIZ_FORMAT.md in LoresCore.
window.LORE_QUIZ = {
  name: 'ThistleLore',
  intro: '15 questions about Thistle Hollow, from easy to really hard.',
  caption: 'Thistle Hollow is an invented small town, made up to show how a Lore game works. ' +
    'The game takes its name from the town, and lore is what a town passes down: its stories, its oddities and its pie.',
  url: 'https://areflectionofyou.github.io/LoresCore/example/',
  year: 2026,
  color: '#2f6b4f',
  notice: 'Thistle Hollow is an invented town. Every question, fact and source in this example is made up.',
  tiers: ['Newcomer', 'Neighbor', 'Old-timer'],
  titles: [
    { min: 0, title: 'Just Passing Through' },
    { min: 4, title: 'Summer Visitor' },
    { min: 8, title: 'Regular at the Diner' },
    { min: 12, title: 'Pie Days Judge' },
    { min: 15, title: 'Keeper of the Diary' }
  ],
  linkedSources: 1,
  questions: [
    {
      id: 'knob',
      tier: 1,
      question: 'What do people in Thistle Hollow call the hill north of town?',
      options: ['Sledding Hill', 'The Knob', 'Mount Pellin', 'Heron Rise'],
      answer: 'The Knob',
      fact: 'The Knob is only 60 feet high, but it is the best sledding for 20 miles.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'festival',
      tier: 1,
      question: 'What is Thistle Hollow\u2019s summer festival called?',
      options: ['Hollow Jubilee', 'Founders\u2019 Fair', 'Pie Days', 'Lake Week'],
      answer: 'Pie Days',
      fact: 'Pie Days is held on the first weekend of August, and every pie is sold by noon.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'lake',
      tier: 1,
      question: 'Which lake sits at the edge of town?',
      options: ['Lake Marrow', 'Lake Pellin', 'Long Lake', 'Lake Ardis'],
      answer: 'Lake Pellin',
      fact: 'Lake Pellin freezes hard enough for ice fishing by late December most years.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'tower',
      tier: 1,
      question: 'What bird is painted on the town water tower?',
      options: ['A loon', 'A goose', 'A heron', 'A cardinal'],
      answer: 'A heron',
      fact: 'The heron was painted in 1974 by the high school art class.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'stoplight',
      tier: 1,
      question: 'How many stoplights does Thistle Hollow have?',
      options: ['None', 'One', 'Two', 'Three'],
      answer: 'One',
      fact: 'The one stoplight, at Main and Mill, blinks yellow after 9 at night.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'founded',
      tier: 2,
      question: 'In what year was Thistle Hollow founded?',
      options: ['1871', '1887', '1902', '1915'],
      answer: '1887',
      fact: 'The first families arrived in the spring of 1887 and found the valley thick with thistles.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'mill',
      tier: 2,
      question: 'What grain did the town\u2019s first mill grind?',
      options: ['Wheat', 'Oats', 'Corn', 'Rye'],
      answer: 'Rye',
      fact: 'The rye mill ran on Pellin Creek until a flood took its wheel in 1908.',
      sources: [
        { name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' },
        { name: 'Ada Brandt\u2019s town diary, 1911 (invented)' }
      ]
    },
    {
      id: 'mayor',
      tier: 2,
      question: 'Who was Thistle Hollow\u2019s first mayor?',
      options: ['Ada Brandt', 'Josef Lindqvist', 'Mary Okonjo', 'Henry Calloway'],
      answer: 'Josef Lindqvist',
      fact: 'Lindqvist ran the general store and held meetings in its back room.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'bell',
      tier: 2,
      question: 'What fell through the ice of Lake Pellin in 1923?',
      options: ['A ferry', 'A church bell', 'A piano', 'A Model T'],
      answer: 'A church bell',
      fact: 'The bell was being moved across the ice to the new church, and divers raised it in 1961.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'pie',
      tier: 2,
      question: 'Which pie won the first Pie Days contest?',
      options: ['Rhubarb', 'Apple', 'Sour cherry', 'Pumpkin'],
      answer: 'Rhubarb',
      fact: 'The winning rhubarb pie came from the Lindqvist kitchen, and the recipe is still a secret.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'oldname',
      tier: 3,
      question: 'What was the town called before 1887?',
      options: ['Pellin Crossing', 'Rye Station', 'Heron Bend', 'Lindqvist Landing'],
      answer: 'Pellin Crossing',
      fact: 'It was only a ford and a trading post until the first families came.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'mail',
      tier: 3,
      question: 'In the winter of 1936, how many days did the town go without mail?',
      options: ['9', '12', '19', '26'],
      answer: '19',
      fact: 'Drifts closed the only road, and the mail finally came in on a horse-drawn sled.',
      sources: [
        { name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' },
        { name: 'A talk with the postmaster\u2019s grandson, 2025 (invented)' }
      ]
    },
    {
      id: 'school',
      tier: 3,
      question: 'What color was the schoolhouse painted until 1950?',
      options: ['Red', 'Yellow', 'Blue', 'White'],
      answer: 'Yellow',
      fact: 'The paint store had extra yellow in 1912, and nobody changed it for almost 40 years.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    },
    {
      id: 'diary',
      tier: 3,
      question: 'Whose diary, kept at the library, tells the town\u2019s early history?',
      options: ['Josef Lindqvist', 'Ada Brandt', 'Mary Okonjo', 'Henry Calloway'],
      answer: 'Ada Brandt',
      fact: 'Ada Brandt wrote in her diary almost every day from 1889 to 1931.',
      sources: [
        { name: 'Ada Brandt\u2019s town diary (invented)' },
        { name: 'Thistle Hollow Public Library (invented)', url: 'https://example.org/' }
      ]
    },
    {
      id: 'motto',
      tier: 3,
      question: 'Where can you read the town motto, \u201CSlow and Sure\u201D?',
      options: ['The water tower', 'The welcome sign', 'The library door', 'The old bank clock'],
      answer: 'The old bank clock',
      fact: 'The clock has run four minutes slow since 1930, which the town says is the point.',
      sources: [{ name: 'Thistle Hollow Historical Society (invented)', url: 'https://example.org/' }]
    }
  ]
};
