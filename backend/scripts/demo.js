import { randomBytes } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApplication, startServer } from '../src/server.js';

const demoDirectory = fileURLToPath(new URL('../data/demo/', import.meta.url));
export const demoDatabase = join(demoDirectory, 'rolemap.sqlite');
const demoPassword = 'RolemapDemo2026!';

const places = [
  { title: 'Café do Cais', category: 'Cafeteria', tags: ['Gastronômico', 'Tranquilo', 'Para trabalhar'], latitude: -8.0632, longitude: -34.8731,
    description: 'Café no Recife Antigo com mesas ao ar livre, bolos da casa e vista para o cais.' },
  { title: 'Parque das Pontes', category: 'Parque', tags: ['Ao ar livre', 'Bom para grupos', 'Tranquilo'], latitude: -8.0595, longitude: -34.8772,
    description: 'Área verde perto do rio, com espaço para caminhar, pedalar ou fazer um piquenique.' },
  { title: 'Galeria Aurora', category: 'Arte', tags: ['Cultural', 'Tranquilo', 'Entrada gratuita'], latitude: -8.0584, longitude: -34.8843,
    description: 'Galeria pequena com exposições de artistas locais e visitas que cabem em uma tarde.' },
  { title: 'Feira da Praça', category: 'Feira', tags: ['Gastronômico', 'Ao ar livre', 'Bom para grupos'], latitude: -8.0674, longitude: -34.8783,
    description: 'Barracas de comida regional e artesanato reunidas numa praça de bairro.' },
  { title: 'Cine Estação', category: 'Cinema', tags: ['Cultural', 'Para um encontro'], latitude: -8.0636, longitude: -34.8836,
    description: 'Sala de cinema de rua com mostras, sessões comentadas e programação independente.' },
  { title: 'Pátio do Som', category: 'Música', tags: ['Cultural', 'Ao ar livre', 'Música ao vivo'], latitude: -8.0621, longitude: -34.8755,
    description: 'Pátio aberto com apresentações de artistas locais no começo da noite.' },
];

async function populate({ database, services }) {
  const accounts = [
    ['Marina Costa', 'demo'],
    ['Admin Rolemap', 'admin'],
    ['Caio Lima', 'caio'],
    ['Joana Melo', 'joana'],
    ['Rafa Nunes', 'rafa'],
    ['Bia Ramos', 'bia'],
  ];
  const [demo, admin, caio, joana, rafa, bia] = await Promise.all(accounts.map(([name, username]) => (
    services.users.register({ name, email: `${username}@rolemap.test`, password: demoPassword })
  )));
  const [cafe, parque, galeria, feira, cine, patio] = places.map((place, index) => (
    services.places.create(place, index % 2 === 0 ? demo : caio)
  ));

  const reviews = [
    [cafe, bia, 5, 'Ótimo café e uma vista linda no fim da tarde.'],
    [cafe, joana, 4, 'Fui com uma amiga e encontramos mesa do lado de fora.'],
    [parque, demo, 5, 'Bom para caminhar perto do rio. Leve água e aproveite a sombra.'],
    [parque, caio, 4, 'O começo da manhã foi bem tranquilo.'],
    [galeria, rafa, 5, 'Gostei da exposição e da equipe que apresentou as obras.'],
    [feira, joana, 4, 'Vale dividir alguns pratos para experimentar mais opções.'],
    [cine, bia, 4, 'A sessão comentada rendeu uma boa conversa depois do filme.'],
    [patio, caio, 3, 'O comentário anuncia uma programação de exemplo que precisa de revisão.'],
  ].map(([place, user, rating, comment]) => (
    services.reviews.createOrUpdate(place.id, { rating, comment }, user).review
  ));

  for (const [user, content] of [
    [demo, 'Montei um roteiro de cinema e galeria para o próximo sábado. Alguém tem outra dica cultural?'],
    [joana, 'Meu rolê preferido para uma manhã livre é passar na feira e depois caminhar à beira do rio.'],
    [bia, 'O fim da tarde é meu horário favorito para tomar um café no cais.'],
  ]) services.posts.create({ content }, user);

  for (const user of [demo, joana, rafa, bia]) services.reviews.report(reviews[7].id, 'comment', user);
  services.reviews.report(reviews[6].id, 'rating', rafa);

  for (const place of [cafe, parque, galeria]) services.favorites.addFavorite(place.id, demo);
  services.itineraries.create({
    title: 'Sábado cultural', description: 'Exposição, sessão de cinema e música no fim da tarde.',
    placeIds: [galeria.id, cine.id, patio.id],
  }, demo);
  services.itineraries.create({
    title: 'Manhã ao ar livre', description: 'Piquenique, feira e uma pausa para o café.',
    placeIds: [parque.id, feira.id, cafe.id],
  }, demo);
  database.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(admin.id);
}

export async function seedDemo() {
  if (existsSync(demoDatabase)) {
    console.log(`Base demo existente: ${demoDatabase}`);
    return;
  }

  mkdirSync(demoDirectory, { recursive: true });
  const stagingDirectory = mkdtempSync(join(demoDirectory, 'seed-'));
  const stagingDatabase = join(stagingDirectory, 'rolemap.sqlite');

  try {
    const app = createApplication({
      env: { JWT_SECRET: randomBytes(32).toString('hex'), ROLEMAP_DB_PATH: stagingDatabase },
      uploadsDirectory: join(stagingDirectory, 'uploads'),
    });
    try {
      await populate(app);
    } finally {
      app.database.close();
    }

    try {
      linkSync(stagingDatabase, demoDatabase);
      console.log(`Base demo criada: ${demoDatabase}`);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      console.log(`Base demo existente: ${demoDatabase}`);
    }
  } finally {
    rmSync(stagingDirectory, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await seedDemo();
  if (!process.argv.includes('--seed-only')) {
    await startServer({
      env: { PORT: '3001', JWT_SECRET: randomBytes(32).toString('hex'), ROLEMAP_DB_PATH: demoDatabase },
      host: '127.0.0.1',
      uploadsDirectory: join(demoDirectory, 'uploads'),
    });
  }
}
