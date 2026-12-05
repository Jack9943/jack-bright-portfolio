USE portfolio;

INSERT INTO projects (title, summary, stack, live_url, repo_url, image, featured) VALUES
('Northstar Studio', 'Brand refresh and conversion-focused marketing site for a digital studio.', 'HTML, CSS, JavaScript, Node.js', 'https://northstarstudio.example.com', 'https://github.com/jackbright/northstar-studio', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80', 1),
('FleetFlow', 'Operational dashboard and workflow automation for a delivery business.', 'React, Node.js, MySQL, Redis', 'https://fleetflow.example.com', 'https://github.com/jackbright/fleetflow', 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80', 1),
('Wellness Loop', 'Wellness booking platform with custom scheduling and content hub.', 'Express, MySQL, Vanilla JavaScript, Stripe', 'https://wellnessloop.example.com', 'https://github.com/jackbright/wellness-loop', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80', 0);

INSERT INTO skills (name, category, level) VALUES
('JavaScript', 'Frontend', 'Advanced'),
('Node.js', 'Backend', 'Advanced'),
('Express', 'Backend', 'Advanced'),
('MySQL', 'Database', 'Advanced'),
('HTML & CSS', 'Frontend', 'Advanced'),
('UI Design', 'Design', 'Intermediate');

INSERT INTO testimonials (client_name, role, quote) VALUES
('Aisha Morgan', 'Product Lead, Northstar Studio', 'Jack brought clarity, speed, and a thoughtful product mindset to our launch. The final experience converted better than anything we had before.');

INSERT INTO page_views (page) VALUES
('/'),
('/'),
('/#projects'),
('/#contact');
