const venom = require("venom-bot");
const fs = require("fs");
const path = require("path");
const db = require("bucksh0t.db");
const numbersS = new db.create("numbers.json", 0);
const axios = require("axios");
const messages = require("./message.json");
const config = require("./config.js");

const wait = (ms) => new Promise((res) => { setTimeout(() => { res() }, ms) });

const prepare = async() => {
    return new Promise((res) => {
        venom.create("inelityAD", (base64Qr, asciiQR, attempts, urlCode) => {}, undefined, { logQR: true, updatesLog: false, BrowserFetcher: false }).then((client) => {
            res(client);
        }).catch((erro) => {
            console.log(erro);
            process.exit(1);
        });
    });
};

setTimeout(() => {
	process.exit(1);
}, 5 * 60 * 60 * 1000);

const start = async() => {
    return new Promise(async(res) => {
        let logCreate = fs.createWriteStream(path.join(__dirname, `/../logs/${new Date().getTime()}.txt`));
        const client = await prepare();

		client.onStateChange((state) => {
		  if (!'CONNECTED'.includes(state)) process.exit(1);
		});

		const telegram = async(msg) => {
			await axios.post(`${config.telegram}&text=${encodeURIComponent(msg)}&parse_mode=MARKDOWN`).catch(err => {});
		};

        const reply = async(message, from, id) => {
            try {
                await client.startTyping(String(from));
                await wait(700);
                
                await client.reply(from, message, id).catch(err => err + "1");
				var logG = `SEND - ${String(from).split("@")[0]} - ${String(message).replaceAll("\n", "")}\n`;
                logCreate.write(logG);
				await telegram(String(logG));
            } catch (err) {
                console.log(err)
                err + "1";
            }
        };

        client.onMessage(async(message) => {
            try {
                if((message?.type !== "ciphertext" && message?.type !== "chat") || message?.isGroupMsg || !message?.sender?.isUser || message?.fromMe) return;
				
				/* Number ADD */
                let numbersControl = numbersS.get(String(message?.from).split("@")[0]);
                if(!numbersControl) numbersS.set(String(message?.from).split("@")[0], new Date().getTime())
				/* Number ADD */
				
				var logG = `RECEIVE - ${String(message?.from).split("@")[0]} - ${String(message?.content).replaceAll("\n", "")}\n`;
                logCreate.write(logG);
				await telegram(String(logG));

                let lastControl = db.get(String(message?.from).replaceAll(".", "_"));
                if(lastControl == "disabled") return;
                if(!lastControl) {
                    await client.sendMute(message?.from, 30, 'year').catch(err => err + "1");
                    db.set(String(message?.from).replaceAll(".", "_"), new Date().getTime());
                    return await reply("Merhabalar, Burası inelity.com Whatsapp Canlı Destek. İlk Defa Mesaj Attığınızı Fark Ettik. Sizlere Nasıl Yardımcı Olabiliriz?\n\nOtomatik Cevapları Engellemek İçin !kapat Yazınız.", message?.from, message?.id)
                }
                
                if(message?.content == "!kapat") {
                    await client.sendMute(message?.from).catch(err => err + "1");
                    db.set(String(message?.from).replaceAll(".", "_"), "disabled");
                    return await reply("Otomatik Cevap Sonlandırılmıştır. Mesajlarınız Direkt Olarak Yöneticiye İletilecektir.", message?.from, message?.id)
                }

                let result = messageSearch(String(message?.content).toLocaleLowerCase());
                return await reply((result && result?.answer) ? result?.answer : "Çok Üzgünüm Ama Veritabanımda Sorunuzla İle İlgili Bir Cevap Bulamadım.\n\nOtomatik Cevapları Engellemek İçin !kapat Yazınız.", message?.from, message?.id); 
            } catch (err) {
				console.log(err);
                err + "1";
            }
        });
    });
}

function messageSearch(message) {
    let minDistance = Infinity;
    let closestSentence = "";
  
    for (const item of messages) {
        const { question, answer } = item;
        for (const sentence of question) {
            const distance = levenshteinDistance(message, String(sentence).toLocaleLowerCase());
            if (distance < minDistance) {
                minDistance = distance;
                closestSentence = sentence;
            }
        }
    }
  
    const similarity = calculateSimilarity(message, closestSentence);
    const randomAnswer = getRandomAnswer(closestSentence);
    return { sentence: closestSentence, similarity: similarity, answer: (similarity < config.distance) ? false : randomAnswer };
  }
  
function levenshteinDistance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    dp[0] = Array.from({ length: b.length + 1 }, (_, i) => i);
  
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
  
    return dp[a.length][b.length];
}
  
function calculateSimilarity(a, b) {
    const intersection = new Set([...a].filter(x => b.includes(x)));
    const union = new Set([...a, ...b]);

    return (intersection.size / union.size) * 100;
}
  
function getRandomAnswer(closestSentence) {
    for (const item of messages) {
        if (item.question.includes(closestSentence)) {
            const answers = item.answer;
            const randomIndex = Math.floor(Math.random() * answers.length);
            return (answers[randomIndex]) ? answers[randomIndex] : answers[0];
        }
    }
    return "";
}

start();