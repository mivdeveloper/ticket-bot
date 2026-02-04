const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ChannelType,
  PermissionsBitField
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 🔧 CONFIGURAÇÕES DO SEU STUDIO
const CATEGORIA_TICKETS = '1466266252262768846'; // ID da categoria dos tickets
const CARGO_DESIGNER = '1402840113515335831'; // ID do cargo designer

client.once('ready', () => {
  console.log(`🎨 Studio Bot online como ${client.user.tag}`);
});

// ✅ Comando !painel
client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (message.content !== '!painel') return;

  console.log('!painel usado por', message.author.tag); // debug

  const embed = new EmbedBuilder()
    .setTitle('Atendimento • Drop Studio')
    .setDescription(
      'Clique no botão abaixo para abrir um ticket.\n\n' +
      '🕒 **Horário de Funcionamento:** Segunda a Sexta, das 10h às 00h\n' +
      '🎨 **Produção de Artes:** Dentro do horário comercial\n' +
      '💬 **Atendimento ao Cliente:** Pode me chamar a qualquer hora, vou responder você!'
    )
    .setImage('https://media.discordapp.net/attachments/1403122124763172986/1466225089417711646/ticket-dropstudio.jpg')
    .setColor('#2f3136');

  const openButton = new ButtonBuilder()
    .setCustomId('abrir_ticket')
    .setLabel('Abrir Ticket')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder().addComponents(openButton);

  await message.channel.send({ embeds: [embed], components: [row] });
});

// ✅ Interações do botão
client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;

  const guild = interaction.guild;
  const user = interaction.user;

  // ABRIR TICKET
  if (interaction.customId === 'abrir_ticket') {
    try {
      // Verifica se o usuário já tem um ticket aberto
      const existingChannel = guild.channels.cache.find(
        c => c.parentId === CATEGORIA_TICKETS && c.name === `ticket-${user.username}`
      );

      if (existingChannel) {
        return interaction.reply({
          content: '❌ Você já tem um ticket aberto!',
          ephemeral: true
        });
      }

      // Cria o canal do ticket
      const channel = await guild.channels.create({
        name: `ticket-${user.username}`,
        type: ChannelType.GuildText,
        parent: CATEGORIA_TICKETS,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
          {
            id: user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.EmbedLinks
            ],
          },
          {
            id: CARGO_DESIGNER,
            allow: [PermissionsBitField.Flags.ViewChannel],
          },
        ],
      });

      // Embed do ticket
      const embedTicket = new EmbedBuilder()
        .setDescription(
          `Olá ${user} 👋  
Seja bem-vindo(a) ao atendimento do studio!

📌 Para agilizar, envie:
• Tipo de arte  
• Prazo  
• Referências`
        )
        .setColor('#2f3136');

      // Botão de fechar atendimento
      const closeButton = new ButtonBuilder()
        .setCustomId('fechar_ticket')
        .setLabel('Fechar Atendimento')
        .setStyle(ButtonStyle.Danger);

      const rowClose = new ActionRowBuilder().addComponents(closeButton);

      // ⚠️ MUITO IMPORTANTE: envia embed + botão dentro do canal do ticket
      await channel.send({ embeds: [embedTicket], components: [rowClose] });

      interaction.reply({
        content: '✅ Seu ticket foi criado!',
        ephemeral: true
      });

    } catch (err) {
      console.error('Erro ao criar o canal do ticket:', err);
      interaction.reply({
        content: '❌ Não foi possível criar o ticket.',
        ephemeral: true
      });
    }
  }

  // FECHAR TICKET
  if (interaction.customId === 'fechar_ticket') {
    const channel = interaction.channel;

    if (!channel.name.startsWith('ticket-')) {
      return interaction.reply({
        content: '❌ Este botão só pode ser usado dentro de um ticket!',
        ephemeral: true
      });
    }

    await interaction.reply({
      content: '🗑️ Fechando o ticket em 3 segundos...',
      ephemeral: true
    });

    setTimeout(() => {
      channel.delete().catch(err => console.error('Erro ao excluir o canal:', err));
    }, 3000); // ⬅️ Fechamento em 3 segundos
  }
});

client.login(process.env.TOKEN);

