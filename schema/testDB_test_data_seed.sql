


INSERT INTO genres (name)
VALUES
    ('Action'),
    ('Adventure'),
    ('Animation'),
    ('Comedy'),
    ('Crime'),
    ('Drama'),
    ('Horror'),
    ('Musical'),
    ('Mystery'),
    ('Sci-Fi'),
    ('Thriller')
ON CONFLICT (name) DO NOTHING;


INSERT INTO directors (first_name, last_name, country) VALUES
  ('Irvin', 'Kershner', 'United States'),
  ('Stanley', 'Kubrick', 'United States'),
  ('Martin', 'Scorsese', 'United States'),
  ('Steven', 'Spielberg', 'United States'),
  ('Wolfgang', 'Petersen', 'Germany'),
  ('Brian', 'De Palma', 'United States'),
  ('Ridley', 'Scott', 'United Kingdom'),
  ('John', 'Carpenter', 'United States'),
  ('Richard', 'Marquand', 'United Kingdom'),
  ('Miloš', 'Forman', 'Czech Republic'),
  ('James', 'Cameron', 'Canada'),
  ('Wim', 'Wenders', 'Germany'),
  ('Robert', 'Zemeckis', 'United States'),
  ('Akira', 'Kurosawa', 'Japan'),
  ('Elem', 'Klimov', 'Soviet Union'),
  ('Rob', 'Reiner', 'United States'),
  ('Oliver', 'Stone', 'United States'),
  ('John', 'McTiernan', 'United States'),
  ('Giuseppe', 'Tornatore', 'Italy'),
  ('Isao', 'Takahata', 'Japan'),
  ('Spike', 'Lee', 'United States'),
  ('Peter', 'Weir', 'Australia'),
  ('Kevin', 'Costner', 'United States'),
  ('Paul', 'Verhoeven', 'Netherlands'),
  ('Jonathan', 'Demme', 'United States'),
  ('Kathryn', 'Bigelow', 'United States'),
  ('Quentin', 'Tarantino', 'United States'),
  ('Clint', 'Eastwood', 'United States'),
  ('John', 'Woo', 'Hong Kong'),
  ('Harold', 'Ramis', 'United States'),
  ('Frank', 'Darabont', 'United States'),
  ('Wong', 'Kar-wai', 'Hong Kong'),
  ('David', 'Fincher', 'United States'),
  ('Michael', 'Mann', 'United States'),
  ('Mathieu', 'Kassovitz', 'France'),
  ('Joel', 'Coen', 'United States'),
  ('Danny', 'Boyle', 'United Kingdom'),
  ('Mike', 'Leigh', 'United Kingdom'),
  ('Gus', 'Van Sant', 'United States'),
  ('Hayao', 'Miyazaki', 'Japan'),
  ('Curtis', 'Hanson', 'United States'),
  ('Guy', 'Ritchie', 'United Kingdom'),
  ('Lana', 'Wachowski', 'United States'),
  ('Lilly', 'Wachowski', 'United States'),
  ('Paul Thomas', 'Anderson', 'United States'),
  ('Christopher', 'Nolan', 'United Kingdom'),
  ('Peter', 'Jackson', 'New Zealand'),
  ('Jean-Pierre', 'Jeunet', 'France'),
  ('Fernando', 'Meirelles', 'Brazil'),
  ('Roman', 'Polanski', 'France'),
  ('Park', 'Chan-wook', 'South Korea'),
  ('Sofia', 'Coppola', 'United States'),
  ('Michel', 'Gondry', 'France'),
  ('Edgar', 'Wright', 'United Kingdom'),
  ('Oliver', 'Hirschbiegel', 'Germany'),
  ('Ang', 'Lee', 'Taiwan'),
  ('Michael', 'Haneke', 'Austria'),
  ('Guillermo', 'del Toro', 'Mexico'),
  ('Alfonso', 'Cuarón', 'Mexico'),
  ('Ethan', 'Coen', 'United States'),
  ('Andrew', 'Stanton', 'United States'),
  ('Martin', 'McDonagh', 'United Kingdom'),
  ('Neill', 'Blomkamp', 'South Africa'),
  ('Jacques', 'Audiard', 'France'),
  ('Denis', 'Villeneuve', 'Canada'),
  ('Nicolas Winding', 'Refn', 'Denmark'),
  ('Asghar', 'Farhadi', 'Iran'),
  ('Olivier', 'Nakache', 'France'),
  ('Éric', 'Toledano', 'France'),
  ('Sam', 'Mendes', 'United Kingdom'),
  ('Thomas', 'Vinterberg', 'Denmark'),
  ('Spike', 'Jonze', 'United States'),
  ('Damien', 'Chazelle', 'United States'),
  ('Alex', 'Garland', 'United Kingdom'),
  ('George', 'Miller', 'Australia'),
  ('Tom', 'McCarthy', 'United States'),
  ('Barry', 'Jenkins', 'United States'),
  ('Jordan', 'Peele', 'United States'),
  ('Bob', 'Persichetti', 'United States'),
  ('Peter', 'Ramsey', 'United States'),
  ('Rodney', 'Rothman', 'United States'),
  ('Lee', 'Chang-dong', 'South Korea'),
  ('Yorgos', 'Lanthimos', 'Greece'),
  ('Bong', 'Joon-ho', 'South Korea'),
  ('Céline', 'Sciamma', 'France'),
  ('Florian', 'Zeller', 'France'),
  ('Darius', 'Marder', 'United States'),
  ('Ryusuke', 'Hamaguchi', 'Japan'),
  ('Joachim', 'Trier', 'Norway'),
  ('Daniel', 'Kwan', 'United States'),
  ('Daniel', 'Scheinert', 'United States'),
  ('Joseph', 'Kosinski', 'United States'),
  ('Charlotte', 'Wells', 'United Kingdom'),
  ('Justine', 'Triet', 'France'),
  ('Celine', 'Song', 'Canada'),
  ('Sean', 'Baker', 'United States'),
  ('Brady', 'Corbet', 'United States'),
  ('Phil', 'Lord', 'United States'),
  ('Christopher', 'Miller', 'United States');



INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Empire Strikes Back', 1, 1980, 8.7, 124, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Shining', 2, 1980, 8.4, 146, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Raging Bull', 3, 1980, 8.1, 129, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Raiders of the Lost Ark', 4, 1981, 8.4, 115, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Das Boot', 5, 1981, 8.4, 149, 'German', 'West Germany');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Blow Out', 6, 1981, 7.4, 108, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Blade Runner', 7, 1982, 8.1, 117, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Thing', 8, 1982, 8.2, 109, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('E.T. the Extra-Terrestrial', 4, 1982, 7.9, 115, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Scarface', 6, 1983, 8.3, 170, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Return of the Jedi', 9, 1983, 8.3, 131, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The King of Comedy', 3, 1983, 7.8, 109, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Amadeus', 10, 1984, 8.4, 160, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Terminator', 11, 1984, 8.1, 107, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Paris, Texas', 12, 1984, 8.1, 145, 'English', 'West Germany');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Back to the Future', 13, 1985, 8.5, 116, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Ran', 14, 1985, 8.2, 162, 'Japanese', 'Japan');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Come and See', 15, 1985, 8.4, 142, 'Russian', 'Soviet Union');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Aliens', 11, 1986, 8.4, 137, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Stand by Me', 16, 1986, 8.1, 89, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Platoon', 17, 1986, 8.1, 120, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Full Metal Jacket', 2, 1987, 8.3, 116, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Princess Bride', 16, 1987, 8.0, 98, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Wings of Desire', 12, 1987, 7.9, 128, 'German', 'West Germany');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Die Hard', 18, 1988, 8.2, 132, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Cinema Paradiso', 19, 1988, 8.5, 155, 'Italian', 'Italy');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Grave of the Fireflies', 20, 1988, 8.5, 89, 'Japanese', 'Japan');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Do the Right Thing', 21, 1989, 8.0, 120, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dead Poets Society', 22, 1989, 8.1, 128, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Indiana Jones and the Last Crusade', 4, 1989, 8.2, 127, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Goodfellas', 3, 1990, 8.7, 145, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dances with Wolves', 23, 1990, 8.0, 181, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Total Recall', 24, 1990, 7.5, 113, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Silence of the Lambs', 25, 1991, 8.6, 118, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Terminator 2: Judgment Day', 11, 1991, 8.6, 137, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Point Break', 26, 1991, 7.3, 122, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Reservoir Dogs', 27, 1992, 8.3, 99, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Unforgiven', 28, 1992, 8.2, 130, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Hard Boiled', 29, 1992, 7.7, 128, 'Cantonese', 'Hong Kong');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Schindler''s List', 4, 1993, 9.0, 195, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Jurassic Park', 4, 1993, 8.2, 127, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Groundhog Day', 30, 1993, 8.0, 101, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Shawshank Redemption', 31, 1994, 9.3, 142, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Pulp Fiction', 27, 1994, 8.9, 154, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Chungking Express', 32, 1994, 8.0, 102, 'Cantonese', 'Hong Kong');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Se7en', 33, 1995, 8.6, 127, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Heat', 34, 1995, 8.3, 170, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('La Haine', 35, 1995, 8.1, 98, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Fargo', 36, 1996, 8.1, 98, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Trainspotting', 37, 1996, 8.1, 93, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Secrets & Lies', 38, 1996, 8.0, 136, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Good Will Hunting', 39, 1997, 8.3, 126, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Princess Mononoke', 40, 1997, 8.3, 134, 'Japanese', 'Japan');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('L.A. Confidential', 41, 1997, 8.2, 138, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Saving Private Ryan', 4, 1998, 8.6, 169, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Truman Show', 22, 1998, 8.2, 103, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Lock, Stock and Two Smoking Barrels', 42, 1998, 8.1, 107, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Matrix', 43, 1999, 8.7, 136, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Fight Club', 33, 1999, 8.8, 139, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Magnolia', 45, 1999, 8.0, 188, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Gladiator', 7, 2000, 8.5, 155, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Memento', 46, 2000, 8.4, 113, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('In the Mood for Love', 32, 2000, 8.1, 98, 'Cantonese', 'Hong Kong');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Lord of the Rings: The Fellowship of the Ring', 47, 2001, 8.9, 178, 'English', 'New Zealand');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Spirited Away', 40, 2001, 8.6, 125, 'Japanese', 'Japan');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Amélie', 48, 2001, 8.3, 122, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('City of God', 49, 2002, 8.6, 130, 'Portuguese', 'Brazil');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Pianist', 50, 2002, 8.5, 150, 'English', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('28 Days Later', 37, 2002, 7.5, 113, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Lord of the Rings: The Return of the King', 47, 2003, 9.0, 201, 'English', 'New Zealand');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Oldboy', 51, 2003, 8.3, 120, 'Korean', 'South Korea');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Lost in Translation', 52, 2003, 7.7, 102, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Eternal Sunshine of the Spotless Mind', 53, 2004, 8.3, 108, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Shaun of the Dead', 54, 2004, 7.9, 99, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Downfall', 55, 2004, 8.2, 156, 'German', 'Germany');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Batman Begins', 46, 2005, 8.2, 140, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Brokeback Mountain', 56, 2005, 7.7, 134, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Caché', 57, 2005, 7.3, 117, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Departed', 3, 2006, 8.5, 151, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Pan''s Labyrinth', 58, 2006, 8.2, 118, 'Spanish', 'Spain');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Children of Men', 59, 2006, 7.9, 109, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('There Will Be Blood', 45, 2007, 8.2, 158, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('No Country for Old Men', 36, 2007, 8.2, 122, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Hot Fuzz', 54, 2007, 7.8, 121, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Dark Knight', 46, 2008, 9.0, 152, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('WALL-E', 61, 2008, 8.4, 98, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('In Bruges', 62, 2008, 7.9, 107, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Inglourious Basterds', 27, 2009, 8.4, 153, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('District 9', 63, 2009, 7.9, 112, 'English', 'South Africa');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('A Prophet', 64, 2009, 7.8, 155, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Inception', 46, 2010, 8.8, 148, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Social Network', 33, 2010, 7.8, 120, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Incendies', 65, 2010, 8.3, 131, 'French', 'Canada');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Drive', 66, 2011, 7.8, 100, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('A Separation', 67, 2011, 8.3, 123, 'Persian', 'Iran');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Intouchables', 68, 2011, 8.5, 112, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Django Unchained', 27, 2012, 8.5, 165, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Skyfall', 70, 2012, 7.8, 143, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Hunt', 71, 2012, 8.3, 115, 'Danish', 'Denmark');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Prisoners', 65, 2013, 8.2, 153, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Wolf of Wall Street', 3, 2013, 8.2, 180, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Her', 72, 2013, 8.0, 126, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Interstellar', 46, 2014, 8.7, 169, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Whiplash', 73, 2014, 8.5, 106, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Ex Machina', 74, 2014, 7.7, 108, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Mad Max: Fury Road', 75, 2015, 8.1, 120, 'English', 'Australia');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Sicario', 65, 2015, 7.7, 121, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Spotlight', 76, 2015, 8.1, 129, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Arrival', 65, 2016, 7.9, 116, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Moonlight', 77, 2016, 7.4, 111, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Handmaiden', 51, 2016, 8.1, 145, 'Korean', 'South Korea');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Blade Runner 2049', 65, 2017, 8.0, 164, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Get Out', 78, 2017, 7.8, 104, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dunkirk', 46, 2017, 7.8, 106, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Spider-Man: Into the Spider-Verse', 79, 2018, 8.4, 117, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Burning', 82, 2018, 7.5, 148, 'Korean', 'South Korea');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Favourite', 83, 2018, 7.5, 119, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Parasite', 84, 2019, 8.5, 132, 'Korean', 'South Korea');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('1917', 70, 2019, 8.2, 119, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Portrait of a Lady on Fire', 85, 2019, 8.1, 122, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Father', 86, 2020, 8.2, 97, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Another Round', 71, 2020, 7.7, 117, 'Danish', 'Denmark');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Sound of Metal', 87, 2020, 7.7, 120, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dune', 65, 2021, 8.0, 155, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Drive My Car', 88, 2021, 7.5, 179, 'Japanese', 'Japan');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Worst Person in the World', 89, 2021, 7.7, 128, 'Norwegian', 'Norway');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Everything Everywhere All at Once', 90, 2022, 7.8, 139, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Top Gun: Maverick', 92, 2022, 8.2, 130, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Aftersun', 93, 2022, 7.6, 102, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Oppenheimer', 46, 2023, 8.3, 180, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Anatomy of a Fall', 94, 2023, 7.7, 151, 'French', 'France');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Past Lives', 95, 2023, 7.8, 106, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dune: Part Two', 65, 2024, 8.5, 166, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Anora', 96, 2024, 7.5, 139, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Brutalist', 97, 2024, 7.4, 215, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('One Battle After Another', 45, 2025, 7.6, 161, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Sentimental Value', 89, 2025, 7.7, 133, 'Norwegian', 'Norway');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('F1', 92, 2025, 7.6, 155, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('The Odyssey', 46, 2026, 8.3, 172, 'English', 'United Kingdom');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Project Hail Mary', 98, 2026, 8.2, 156, 'English', 'United States');
INSERT INTO movies (title, director_id, release_year, rating, duration_minutes, language, country) VALUES ('Dune: Part Three', 65, 2026, 7.8, 150, 'English', 'United States');
