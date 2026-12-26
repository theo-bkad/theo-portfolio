// Add a new object to this list to display another project.
export const projects = [
  {
    id: 'turbofan',
    title: 'Dual-spool turbofan assembly',
    status: 'Completed',
    tool: 'SolidCraft',
    description: 'A 1,008-body dual-spool turbofan with 23 master parameters and a 20-petal nozzle.',
    model: 'Models/Turbofan_Master_Skeleton.glb',
    fallback: 'Media/Screenshot 2026-12-26 124728.png',
    images: [
      { src: 'Media/Screenshot 2026-12-26 124529.png', caption: 'Front view' },
      { src: 'Media/Screenshot 2026-12-26 124728.png', caption: 'Assembly view' }
    ],
    stats: [
      ['1,008', 'Bodies'], ['17', 'Rotor stages'],
      ['23', 'Master parameters'], ['20', 'Nozzle petals']
    ],
    process: [
      ['What I built', 'Built and kept track of a 1,008-body LP/HP turbofan with 17 rotor stages and rear exhaust parts. Checked 86 rear bodies in a test copy at 0° and +8° with actuator extensions 1–8 turned on and got zero collisions.'],
      ['Constraints & trade-offs', 'Kept all experiments inside a separate test copy. The master remains loose bodies on a grounded root.'],
      ['Challenge & fix', 'Full interference checks timed out at 60 seconds with 414 unchecked pairs. Some actuator link brackets also clipped at full travel. Splitting checks by bounding box and adjusting clevis offsets cleared the tested positions.']
    ],
    notes: 'Notes/Jetengine.txt'
  }
];

// These details appear on the contact page and at the bottom of the homepage.
export const contact = {
  email: 'Theo.Bnmeziane@icloud.com',
  linkedin: 'https://www.linkedin.com/in/theo-benmeziane-729ba1443/'
};

