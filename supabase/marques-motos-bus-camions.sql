-- Marques supplémentaires (motos, autobus, camions, remorques, porte-voitures, véhicules municipaux).
-- À exécuter une fois dans Supabase : SQL Editor > coller > Run. Sans risque : les marques déjà présentes sont ignorées.
insert into public.brands (name) values
 ('Kawasaki'),('Ducati'),('Harley-Davidson'),('KTM'),('Triumph'),('Royal Enfield'),('Bajaj'),('TVS'),('Piaggio'),
 ('King Long'),('Higer'),('Golden Dragon'),('Ashok Leyland'),('Marcopolo'),('Zhongtong'),
 ('DAF'),('Renault Trucks'),('Sinotruk'),('Shacman'),('FAW'),('Dongfeng'),('Hino'),('Mack'),('Freightliner'),('Foton'),
 ('Schmitz Cargobull'),('Krone'),('Kögel'),('Fruehauf'),('Trailor'),('Wielton'),('CIMC'),('Faymonville'),('Fliegl'),
 ('Lohr'),('Rolfo'),('Cottrell'),('Kässbohrer'),('Faun'),('Dennis Eagle'),('Bucher Municipal'),('Rosenbauer'),('Mitsubishi Fuso')
on conflict (name) do nothing;
