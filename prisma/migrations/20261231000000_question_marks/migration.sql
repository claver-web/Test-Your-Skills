-- Repairs 1274 past-paper questions: puts back underlines (__word__) and blanks (______) lost on import, and says what to do
-- where the instruction was missing.
-- Only the question text changes, and only where it is still exactly what was imported.
UPDATE "Mcq" m SET "text" = v.fixed, "updatedAt" = timezone('UTC', now())
FROM (VALUES
('217e327e24d9d4db28edebd39c2064635e1ab2d5', '6a333f35cc54cd0f1a915ef33fedd111', 'Select the most appropriate option that can substitute the underlined word in the given sentence. Even in cold weather, the __reliable__ car always started on the first try.'),
('c7cc53db7f9a7a542ffe68ebe6f5aa8f0fbc6fde', 'e5f0ce04fa89e6f52fb1ed6322628cec', 'Parts of the following sentence have been underlined and given as options. Select the option that contains an error. __Policeman__ came to __my village__ and asked about __a person__ who burgled __a house__ last night.'),
('eaa35da3ffedbc16e883e90900b149ed2a351d17', 'fd80a00772820b309dc5c24e862fd19a', 'Choose the word closest in meaning.

The skunk had a __conspicuous__ spinal stripe.'),
('597a40c5507dfa5dde81a0a7dcdd4b6d1c973723', '365acd193430e697b6dd653b9eb4392a', 'Choose the word closest in meaning.

He scores good marks in exams as he is quite __meticulous__.'),
('4c5051e220c3f1d1057471a4d1efe31d8a1ba15b', 'a6f5ba9858877741ed004ad71616778d', 'Choose the word closest in meaning.

Mr. Sen is __clever__ enough to handle his professional hazards.'),
('cd674afe3b201e1f3242d03d92d7b16d878a0bd0', '1a2beb8297b36a446b3dbc3553508fb7', 'Select the option that rectifies the spelling of the underlined word in the given sentence. It was a __privvilege__ to receive the award from the President.'),
('e533b200022bbeaceb1ea3c9a0ce8e5434663c90', '8a2eba9bfc4620c719b289c18293451b', 'Choose the word closest in meaning.

She argued against the unnecessary __split__ in the committee.'),
('0a13454f00e731fcf92c6f7bc405e6bf9ce07c8c', '5ecb2417b290cf555f9d8984d87a257c', 'Choose the word closest in meaning.

The __experienced__ surgeon handled the delicate procedure with care and precision.'),
('7fe115af5934ef258796d8289662cd325ae39c90', '55101a4ee88b2b2fdbfe1273322b92f2', 'Choose the word closest in meaning.

The company plans to __expand__ its business to the international market.'),
('6e992c28da9b66384c243b09734e6e04e1bd7216', 'd284bb1ef4254b199335c6a684b8023e', 'Choose the word closest in meaning.

Last week''s rain __ravaged__ the whole city.'),
('d16707eca91bdf96da55939167d21f345a68345c', '91b9132077648d18b59a12a910c4916c', 'Choose the word closest in meaning.

Arthur has some strange ideas, but on this occasion, I am __inclined__ to agree with him.'),
('dbbae84f12c11645ee66bf83e71bfb2316bf40d3', '691b484f1897645b8fccba05a444d7f2', 'Select the most appropriate option to replace the underlined segment in the given sentence. They __spoke__ about the political turmoil in the state.'),
('b41906a18bcf537467f1db3e5253a85c37db839c', 'c9ffdd75e5aa152b19885c494a0ba5cd', 'Choose the meaning of this phrase.

Substitute the underlined words with the option that is closest in meaning to it. Give us some __room for improvement__.'),
('ec06725b684e000911d191a1aa78b329d68fcdfa', '641c89b3d578200b45186858cd2cb645', 'Choose the best option to fill in the blank.

Snow ______ lightly as everyone was leaving church.'),
('28fb817495e591e1280cee9e03ffab930f17dea0', 'aa5ec2f6241e6eeb5ac6ca17b8805c41', 'Choose the best option to fill in the blank.

The royal messengers ______ out last night.'),
('81f432eef23e28464673fea8ca0017a85cebf4ad', '0db483f236374e3d4f18efe8b0520e33', 'Choose the best option to fill in the blank.

He ______ his teeth against the curse on his tongue.'),
('392c0b819b51a85fbd23a9095dbf49206399eb01', 'f5b645936030ce8968da1237afe7e91d', 'Choose the best option to fill in the blank.

______ slightly bitter oranges to remove the red color which covers their skins.'),
('408dcf12574275616be05912c7d8827cb9664456', 'df43945de094db6b5cd8588ce6482201', 'Choose the best option to fill in the blank.

My friends, being incredibly nerdy linguists, ______ to make fun of the syntax.'),
('2d6991d54f4f7a18f6bbbd98fb81b851148f7802', '89d055acbd489474b94c086e0003fd54', 'Choose the best option to fill in the blank.

Indonesian police fired warning shots, tear gas and water cannon to try and ______ the crowd.'),
('03314dfc2e669dafb2fa121d7bde976ea254548e', '5172a98c629cfdd3526577eccce51060', 'Choose the best option to fill in the blank.

Mentally strong people do not ______ to suicide over trivial issues.'),
('553f22233530942068dc36d716734f528ad5b8bb', '48894b7fbfcebb9019e98bb85c99bf0d', 'Select the most appropriate ANTONYM of the underlined word in the given sentence. What __surrounded__ Lena as she journeyed through the forest?'),
('2bfc6b39a30500552be8ff5d39a50332a1fe2e77', '8631e611fffba2d99a6d2a7f401e511d', 'Select the correct spelling of the underlined word in the given sentence. What was Lena''s reason for following the __trial__ on the map?'),
('c9043b609f725e61950db119132dcad4598ac8ed', 'df433288faee0460465def1946619527', 'Select the most appropriate meaning of the underlined word in the given sentence.
He is an __atheist__, although he respects everyone’s belief.'),
('e93cfa2af227cd3fca8df2bb2c6c4123711d043d', 'c36771411f00c66c7a1ba2114bf4321d', 'Select the option that can be used as a one-word substitute for the italicised segment in the given sentence. Tin is __easy to shape in any desired form__.'),
('08c62485c3874860a6f4aac8ab24cbdc3921b1d6', 'cbd74258e439bd91e2d1c06415f69712', 'Choose the most appropriate meaning of the underlined phrase.
He''s still __keeping his chin up__ despite all his health problems.'),
('8f8131551f17213fd3857b44303ecd599418a781', '9677508b525d15146454a2fc1c961f33', 'Choose the word closest in meaning.

Ms Marry is a __barbarous__ lady.'),
('d0fe1793334267685659dea4d4d61195de80cf19', 'b9428d128b4809d467ba65c9f66811d4', 'Select the most appropriate option to substitute the underlined segment. Ruby fell victim to __the green eyed monster__.'),
('9b188772a3173babb5bcbeecb73e9ce5cda152a2', 'f7c05138fef8c44b6a962c7da3d10c80', 'Choose the word closest in meaning.

I suppose dancing that well would require a lot of actual __application__.'),
('108b855df118386738198755c4ce5621992994be', '5c166e0269b08d31ba47eb0afcd3bb37', 'Select the most appropriate option to substitute the underlined segment in the given sentence.
Raju’s job as a clerk seemed to be bad at first because of the low salary, but resulted in __something good happening later__ because it saved him from being unemployed.'),
('a65d665c8c41f7f0978f60339a7e33ab4967a453', '978b856717be486779ab9d011d5175be', 'Select the most appropriate option that can substitute the underlined segment in the given sentence.
My cousin works __day and night__ to achieve success in life.'),
('b2f96510e39166f14dcf09ab721bc99f9d581cad', 'd8aeed805874b269a26a977007dcfd95', 'Select the most appropriate option to substitute the underlined segment in the given sentence. The __betrayer__ of the country was at last unmasked.'),
('4d624a69eda7b62773cd654f08977d7cf61a29b0', 'fafe0cab70fc6ae57c1416310ee92acb', 'Select the most appropriate idiomatic expression that can substitute the underlined segment in the given sentence.:
It feels like I __made a promise of more than my ability__ when I promised to complete this worksheet in one day.'),
('86a87c2b477071b176781c78656c34d234ac3b13', '987b03a4f1c7b1a4f1769c6e5f38373a', 'Based on the situation in the sentence, select the most appropriate idiom for the underlined segment.
After the Pandemic, his business crumbled and he __is in a difficult situation__.'),
('10c704c5757e74990cc2ddb1a0b87d0d96dec9e7', '5b4b2dcbb63b3a0f45c6277b38031f51', 'Select the most appropriate idiom that can substitute the underlined segment in the given sentence.
The players like the coach because he is __honest, realistic and practical__ in dealing with them.'),
('79e426d4d69f0d8fd18e2090ed1af9f3d8df3c31', '16e6584517e8e8303931f90db9e4968b', 'Select the most appropriate idiom for the given situation focusing on the underlined words.
I invited them to my anniversary dinner but they had other plans, so they decided to __politely decline with the implication that they may come at a later date__.'),
('9b3113da2465a75194c6f4d3e59472cb50ebe3ec', '48dba56f2a1cd64c3ee0c47e3d32b1ab', 'Select the most appropriate idiom that can substitute the underlined segment in the given sentence and complete the sentence correctly.
It is important to take this opportunity to make a name for yourself - __beat around the bush__.'),
('b4ab19e453d38138528be86330aa7b00f89a8060', 'd38e8376da82155bd7d122ac7cc44a2f', 'Select the most appropriate idiomatic expression that can substitute the underlined segment in the given sentence.
He is very strict with his students but __good-natured__.'),
('0ae6ef570221a296940d038a262601a2ab32465c', 'c6e3aae11adcd5d0f6f6835b1eca61d1', 'Select the most appropriate idiom that can substitute the underlined words in the given sentence.
It’s Christmas and everything looks so beautiful. It makes me believe that __life is wonderful and pleasant__.'),
('129b119283437da1b121e666b464d36121320ea1', 'd0c049c97a96ac2b0fc5cd4d9c7747ed', 'Select the most appropriate idiom that can substitute the underlined segment in the given sentence.
We need to make sure that criminals like these get more from the authorities than __a very mild punishment__.'),
('860ab4ce9e4d72551f077e94ec29015a3d99e8b1', 'b3e60341511fe743e64befa82d661018', 'Select the most appropriate idiom from the options to replace the underlined segment in the given sentence.
After his business failed, he had to __reduce spending and adjust to a frugal lifestyle__.'),
('1dad605c684ccad6280bb56d584cbc79fa4e37a0', '19bd2db3c4e94f78fa947de1e4a37e48', 'Select the most appropriate option that can substitute the underlined word in the given idiom.
A __goose''s__ eye view'),
('a6a2fb14397501b3c63fec1247a35011fb0d0b55', 'e0069ba77d9cb227cb935b7ad929ff4f', 'Select the most appropriate idiom for the underlined part in the given sentence:
Amar was left __in a difficult situation__ by his business partners.'),
('f62a52056151d0b451ff049f2b6efb58d30f2b3f', '0a677bb7235d29f4ededf972b07ab7d1', 'Select the most appropriate meaning of the underlined segment in the given sentence.
I sent the agreement over for them to sign so __the ball is now in their court__.'),
('974145f3ecfce831e8698a41316d5a9b329e8d32', 'f2808a1cd5fd3c36bc7c7671fb67b4f6', 'Choose the meaning of this phrase.

In the following question, a statement has been given with highlighted text. You are required to replace the text with correct phrase given in the options.
His __intriguing mastery__ of the English language allowed him to write eloquently.'),
('7dd75f2564d68b09420f2d84d390f81b33245473', 'b3b48b78f6895cb6b98d67bad129c4ae', 'Select the phrase/idiom that will improve the underlined part of the given sentence.
When our principal said she was leaving the company, I __played out the opportunity__ to fill the job.'),
('7f8b7e8de1019abeb66a5ed0b5b8532aefc71df3', 'e8ea78dbd2187efe5d31f50ce7fe2c50', 'Select the most appropriate option that can substitute the underlined word in the given idiom.
At the __last__ hour'),
('ab7f7f9f652c1af98885527abd5fd267e50bc356', '9f475ec30a5179b12e4512a7886cf179', 'Select the most appropriate meaning of the underlined segment in the following sentence.
Don’t you think that __the cat’s in the cradle__? You never make time for me.'),
('1bdce876353c5c17c74f9933c8c20dbba8ce1d3b', '1e6711b86525745eed98711749e899b9', 'Select the most appropriate idiom that can substitute the underlined segment in the given sentence. He got a __burst of energy__, and started digging again.'),
('d0bbae254c867402f1cb9f5b2c82af7c7f95cb4f', '7f762064e4bd735facdf3cbe04a224fb', 'Select the most appropriate idiomatic expression to substitute for the underlined segment in the given sentence. I had __to work late in the night__ for nearly three months to write my first book.'),
('09e92f75208ca3eb70c9ea07ceab4424720b200e', '4576d2ea3435b614da478be8864413bd', 'Choose the idiom that can best substitute the underlined part of the given sentence. Shelley __ignored__ her father''s wish of studying arts and instead took admission in commerce.'),
('a17ea13d82ba42988831211277e16ec57a36b72e', 'f1b36029b2dd650fd6cf068751b765e2', 'Select the most appropriate idiom that can substitute the underlined segment in the given sentence. Do you believe that you __have a possibility__ of getting that job?'),
('bd0acf3ee45890b9dcca5dc06e5cac82dd12110f', '1f22ea8bd909f15956a71b7e62bdcc43', 'Select the most appropriate idiom for the given situation focusing on the underlined segment. The modern era statistics data provides __useful advantage__ to the players at competent level.'),
('0d49ab46bf60dc45b1278cc61f7965e3de7ce599', 'a1032f493380f5fce362b7b0a58a8b2e', 'Select the most appropriate option to substitute the underlined segment in the given sentence. __At some point in the past__, there were rows of temporary shops that used to display various cooking utensils.'),
('781e5e4e15817ec33671e9de4971835068776a19', '1303e2ffd7019412c7e136230350e12b', 'Select the most appropriate meaning of the highlighted idiom in the given sentence. Nancy held a grudge against her teacher for a long time, but she finally decided to __let bygones be bygones__.'),
('8d1cadb626e791a1c49260cfa91dfc11fc78085a', 'be227b9372c7c72738f8ddee9f39b748', 'Choose the option which means the same as the underlined segment. The boss wanted to __finish__ the case before the arrival of the Inspection team.'),
('5d53869024042ff4b582271e659bb0e4646b71f3', 'df65008e9fdbc188d290aa054d307d4c', 'Choose the meaning of this phrase.

Replace the underlined segment with the most appropriate idiom/phrase from the following options. This is __the critical point of the issue__. One should always be focused on it.'),
('197784a3e459a133e48abe0c924be7c20ffcabb4', '34345b874deca57bf0991f10bbbbb732', 'Select the most appropriate meaning of the highlighted idiom in the given sentence. She said she liked my hair, but it turned out to be a __left handed compliment__.'),
('47e82b355304f9427caa9332b91f3076d4e87d6a', '98e546f67be6da476ad5569a6db8239b', 'Select the most appropriate option that can substitute the underlined segment in the given sentence. The team leader tried __to remain positive or optimistic in the situation__, even though they were facing tough competition and limited resources.'),
('45aeac4def8d90c7511573596f1ffdebe7ec0170', 'f51bb09dfa6ab89aa5f2defd9c578f6b', 'Select the most appropriate meaning of the underlined segment in the given sentence.
Our team is all __on the same page__ when it comes to our goals for the upcoming project.'),
('983b851a0c04d3b6608f93f711add5c9472572f5', 'a98c0f10d4a8d0831896fd8c3dbad4b6', 'Select the most appropriate option to substitute the underlined segment in the following sentence.
With the harsh words of the boss, Srujan felt sad, but his colleague''s words __created insult to injury__.'),
('c155fa4a9b14982296923cc9ac0ef05f46f19d3b', 'baec1ea2679127446af5c4f0565d324f', 'Select the most appropriate idiom for the underlined segment in the following sentence
Brave people never hide __at the moment of decision__.'),
('7de6917d252c2e4057d1402aa84b4728f1ca2276', '7854578f116249423e0d1387aae49afb', 'Select the most appropriate idiom for the underlined words in the given sentence.
The candidate blamed the persistent traffic jam as reason of his being late and the interviewer __believed him though he was not convinced__.'),
('e71858a0208a19682f9fb31dfceb3c6355d74fe2', 'd7d2cddd179f905be54f161a1fb2fd16', 'Select the most appropriate idiom for the underlined segment in the following sentence
Raima takes her classes __very attentively__.'),
('b657e48c93806d278d85bc89017466a387b8b56a', '726248ef03dc31f4aeb0355a351d9fb0', 'Select the most appropriate idiom for the underlined segment in the following sentence .
We should protect ourselves from __jealous__ people.'),
('05e0bb356218014601b3286267969e57c278c549', '73500a5c461589856c1238914cfdce1c', 'Select the most appropriate idiom for the underlined segment in the following sentence.
The servants know the __secrets__ of the family they are working for.'),
('7b66977efebf03dcb135d9718ef4befdad01a2c9', 'e2bb1eb44f587eebe99a139f9db023aa', 'Select the most appropriate idiom for the underlined segment in the following sentence.
Shruti is a __strange person__ because of her attitude.'),
('417b1a9f7278109b11061cfc84dbb494171b8534', '034da4e4974dbf3451b1b13c417a0f7d', 'Select the most appropriate idiom for the underlined words in the given sentence.
Playing fantasy games on internet is an easy way to __make money quickly__ but it''s risky.'),
('e5581c814a1aa4287ee762ea90c97377f27925dc', 'd8b9d26f632647f2c5deee118ee5270b', 'Select the most appropriate idiom for the underlined segment in the following sentence.
Rohit is very mischievous and __always annoys his teachers__.'),
('ba2ed2985387b4e0d118420642cab5aa654087bd', 'dd3b196f37427562dc37f29fa3bac5ba', 'Select the most appropriate idiom for the underlined segment in the following sentence.
The child played the video game __as much as he wanted to__.'),
('7a934ed42d2e6c90228d0a7eeed864bed3862a69', 'b512967ba0adb6d383d99e93202057f4', 'Select the most appropriate idiom for the underlined segment in the following sentence.
The __proud__ people forget the fact that the world is tangible.'),
('32094615d8e29f93a10d37d0a56ef286a5429666', '0cb661c4344a3527938d5bd5f5c3332e', 'Select the most appropriate option that can substitute the underlined segment in the given sentence.
Tourists from __all around the world__ visit Agra to see the Taj mahal.'),
('a66e4f2268587892bc909694412100b234356d05', '8ac51fe2ed5dc95df18c14e229fe7094', 'Select the most appropriate option to substitute the underlined segment in the given sentence.
Teja is a successful businessman; he always __makes hay when the moon shines__.'),
('884ac5ba24d4b8a37b9d528060d0ce5daaadb04f', 'db65c16e8cb4dd5cf586e28db52c0379', 'Select the most appropriate option that can substitute the underlined segment in the given sentence.
I told Benny that __the die was cast__, and there was no further escape.'),
('280fc85edb12e133bc742a45b52faed2f34f43e0', '5664a1e1b3bc1c06318bd88f5dd445d5', 'Select the most appropriate idiom for the underlined words in the given sentence.
Piyush is __inexperienced__ in leather industry.'),
('8b7e9c63aadb3b7a30469a72d9a5b9ee99da825a', 'ca5f305c9b7e9a40b7ac358c77c017a7', 'Select the most appropriate idiom for the underlined words in the given sentence.
The childhood days are __peaceful days__ of our life.'),
('ab2c33c74f617672e47b490576c83ecb29772ab7', 'c1be686575ef96af75c0f39a5e4f2d47', 'Select the most appropriate idiom for the underlined segment in the given sentence.
When he made fun of the sage, who was already infuriated, it __made a bad situation Worse__.'),
('8153c89a44ec391fcf4616f29a66bea28ac49711', '33c89752712307537bc5ad24ce91f597', 'Select the most appropriate option that can substitute the underlined segment in the given sentence.
My mother asked my father to increase her __personal use allowance__.'),
('c7d798c0d9ffdd930692dfe68ae9fa37f73d6b2f', '23119377af7617489cd1a8af65f33046', 'Select the most appropriate idiom for the underlined segment in the following sentence.
Everything in the mansion was __in great confusion__ after the robbery.'),
('46522f93cd6c9038338d5cead59af80bba47ee39', '999e0aea4a1b8da3bcb4db083566f78a', 'Select the most appropriate idiom for the underlined words in the given sentence.
He was alone and knew the dangers ahead during his journey, but he __tried to keep up his confidence__.'),
('8fc43642b0facd5664f7e0bee5f41d373f66200d', '87d8a962b4e8f75e942968525655a4b8', 'Select the most appropriate idiom for the underlined segment in the following sentence.
Nitish''s promotion is __due__.'),
('2f1fc19db791d24fd66a8f034c8459f25a52408b', '16c5d320d66adbe4ca7e46b6dccde832', 'Select the correct idiom that can substitute the italicised group of words in the given sentence.
My business partners thought that I would simply accept their cheating, but they will soon realise that __I am more powerful than what they expected__.'),
('fee8b6309fc42d8de42b6d7d0fbc99cd7516fc4f', '72e2cd3a854bfb090d1fe14c9d594ed1', 'Select the most appropriate idiom/phrase that can substitute the underlined segment in the given sentence.
Mahesh has learnt __not to take things seriously__.'),
('d90341e69388896594b7f706fd317df269986545', '99daded6fe55b6a613458b3b38e87132', 'Select the correct idiom that can substitute the italicised group of words in the given sentence.
Shelley has been __contemplating__ for a few days but still has not decided to quit the job.'),
('d0ec02422fac64317173a6704a71180650a1c83a', '919c881169fe4ead6793968987586ae3', 'Select the correct idiom that can substitute the italicised group of words in the given sentence.
You must not participate in the marathon this year without any training. It is __an unreal hope__ on your part!'),
('8de4ece2b1a51339008206a8f5f931c822458eb2', '696eba4dcd1384c14ce284969d44e27f', 'Choose the option which means the same as the underlined segment: His deep study of the case __uncovered more problems__.'),
('9f7ad99e68c8e6c739ce499f6344b52ba3b997dc', '1fa3893013db3d50bb873042a8563da3', 'Select the idiom that gives the most appropriate meaning of the underlined phrase in the following sentence. Our secretary is always in the mood for an argument. He must learn to __keep quiet__.'),
('aeda0a45a7983be5ba5096e422a0f7d3d6fb0a13', '7eda1ad8e0f4bd7ef52c09d7cd4e7de6', 'Select the most appropriate idiom that can substitute the italicised words in the given sentence.
He was sacked from his job because of __a grave error__ on his part.'),
('511619462b64a40764b01ea663e0bdc7645c7d08', '7e3dab590752bce9183e8497a33b40cb', 'Select the most appropriate idiom that can substitute the italicised words in the given sentence. Some people still feel that they have very little __freedom__ to be innovative in their work.'),
('67b860abbe599a50971d4c491f409ed30e0020c9', '183cc3707e3d973e20e45657d355a4b0', 'Select the idiom from the given options that gives the most appropriate meaning of the highlighted text in the following sentence.
A village fair is __a place that contains many interesting objects__. People of all age groups eagerly wait for this.'),
('bfad2a66239ff08b4440f9087ff9309dc2ca1431', 'd5ee628ec79dcd48d3cd4b1793144a34', 'Select the correct meaning of the idiom in bold and italics.
Our __hearts go out__ to the families of the victims of this terrible tragedy.'),
('9d50ef96bd235c2db684712836ee895c7b945829', 'fde63ed1180883e4b83dab8b3b04ffc8', 'Select the correct meaning of the idiom in bold and italics.
Look, __the devil is beating his wife__. Do you think we''ll see a rainbow?'),
('cc758e305c280de4a14872b98943ea5171635f9c', '7caa803105133386b164d342b97a2f3a', 'Choose the word closest in meaning.

He was publicly scorned due to his __predilection__ for luxurious items.'),
('3c6783ea7291c1f828ec8f572a70f5ddd44376a1', '37a2836236f7602467e8b92d4560766c', 'Choose the word closest in meaning.

Sarika''s husband had been undergoing __vicissitudes__ in his fortune since 2002.'),
('0b6c88b2d2d2159f8512c9d2d7a3f01b0dfb4de9', '5e3533e441b38a0a382a1c961cf55461', 'Choose the word closest in meaning.

Jack was given the responsibility of driving, as he was the only __teetotaller__.'),
('87b8c5f04f3ab3ff08fd64b54979ca63fc461a71', 'c8654c44aed8c1ada1df2bf3b3536677', 'Choose the word closest in meaning.

Huxley was an __exponent__ of Darwin’s theory of evolution.'),
('4ba97e5c1d729dd8dd33fe034b3afd75e0e056f6', 'b24450ad84be954c041d613b730969d6', 'Choose the word closest in meaning.

The detective''s job was to __discern__ the truth from the web of lies.'),
('075058a4f7f482ef98090999b7d0bdb1dae53b70', '1725a9290ae47b9c70c5ca6ceda9717d', 'Choose the word closest in meaning.

Samira is a lady who needs __extrinsic__ motivation and will not work on her own.'),
('a290a7da54c70c303a2d072ceda0303f9896155b', '1cf008820f8fc80a6687051d9ae57dd2', 'Choose the word closest in meaning.

We’d better watch our step and not give him any excuse to __harass__ us further.'),
('2f184f83d201bad1c37116a44eb96ee98003e955', 'af58d641a8bb6a4f82c80c91682e7865', 'Choose the word closest in meaning.

No __altruistic__ act is truly sincere.'),
('907587fead9bb239a2c3c6227478df7f27058b0a', 'dfca3bb00dc995c070dd337f6a5cbf90', 'Choose the word closest in meaning.

I would love to __organise__ the farewell party at my house.'),
('3014834dd4b4ad27b19983ff1807d536516e6016', '442cdc1f4346baa0977f0578fae313e4', 'Choose the word closest in meaning.

The Morbi bridge mishap has left Gujarat in a __deplorable__ state.'),
('3578484dbb902d7f30dcfb4a597c3253a641c3d1', 'ec3487ddfdcb11b8b92ae2d7b67d1ffa', 'Choose the word closest in meaning.

He tried to __alleviate__ the sufferings of his neighbours.'),
('20803705ca6826ca814901a99f3d02cec3ce1983', 'c75b1f1fdcaca211aeb72edd2979b8ad', 'Choose the word closest in meaning.

Solomon’s reputation as an accountant is __taintless__.'),
('7420ae5a1db023cead103d436ca9120050361795', '8c41264774b03d412b9450b119740f2c', 'Choose the word closest in meaning.

She was __overstrung__ before her dance performance.'),
('e12c946df79a921232ad6da022174107f3f7731c', '8203ee9c4cc4f04a71efc30ec59a4f18', 'Choose the word closest in meaning.

Layla is the Sultan’s __consort__.'),
('b2dc0b146e58dd524fdb0caf4a8c48498d5a808f', 'fd5161ac77a30552121a802654395c1b', 'Choose the word closest in meaning.

Many people love to visit __enchanting__ hills.'),
('4582338eb271c3e14aee95d956f0a03b922ae1bb', '6beed876a8bae25a6111409c1287c222', 'Choose the word closest in meaning.

How did we end up in this __rapturous__ situation?'),
('2df04fd9af5759cceaa09b8ed85e924807fe3a12', 'b6bf2856d0eaeac4e36f25287e772f01', 'Choose the word closest in meaning.

One of Ram’s __leisure__ activities is tennis.'),
('8de2e74e7ffe0c056f324c92ca84a083203adcbb', '47a9f5fb822cdf1e45d9fec681d3f5cc', 'Choose the word closest in meaning.

His approach was filled with such __perseverance__ that it was difficult to overlook his merit.'),
('b9369a87436332cea6260bafa9b368ef67484f6f', '1617f0a3f91bb83f3726d22886d5384b', 'Choose the word closest in meaning.

I was completely __mesmerised__ by the performance.'),
('9fe8b8c7cb741a7c09b59395e6ee2add83e3a6cc', 'f6916afebbeceb36589b38184647863a', 'Choose the word closest in meaning.

A period of free outdoor play can provide a very necessary __respite__ from the hustle and bustle of the day.'),
('0ba9fa29949064fb4ccaae5e003b49a3b6fb45a2', 'e849d0768e709383242aa1c67ceecf32', 'Choose the word closest in meaning.

She is a very __creative__ artist and one can see that in her paintings.'),
('1dbcfb179f0a5365a6926152a2a3513dd22f84a1', '4bc7a03ebd7a9705a409ee8c74bc46d7', 'Choose the word closest in meaning.

It takes time to __adapt__ to a new environment.'),
('ba2cd14ddf6a60bdd2f535fd265e00bf722cc413', 'ecb24aa169f98ad2eddc79de8780cfc0', 'Choose the word closest in meaning.

The city has __immense__ coal piers.'),
('3ce3ae9e868f25f60aab95da6a4f0e8803709757', 'ed93c58a325d26aadc746bb4d7f3a351', 'Choose the word closest in meaning.

I saw a shabby looking man living in the __cavity__ of a mountain.'),
('cf2490b8a01527fe12b8f74f43c779cd466c3bd9', '3a7291c5d53fcc718b485fb65869e1c0', 'Choose the word closest in meaning.

This is a clear example of __conflict__ of egos.'),
('2a3215727e698288527995cbc5c0e55cf55203d1', '43d0fc2f67a53caa26df47a91d566f2a', 'Choose the word closest in meaning.

This building is __colossal__ and it can hold a village’s population in it.'),
('f536154a568678c79a3314ac340808e7321e61a0', '279b7d1835ccd6ca5d057c784dad6e2c', 'Choose the word closest in meaning.

At times, David behaves in a very __obdurate__ manner to kids.'),
('86000eb9d03eb0fb7b27105f1869df5db9670022', '57901756574990d48a986938eca0e437', 'Choose the word closest in meaning.

Sachin Tendulkar was an __indispensable__ member of the Indian cricket team in his days.'),
('2a68c3ca3f030cd6eedf345cbc21ea6b5d6eba4d', '7f5eb49afd74609565a77756d0aec632', 'Choose the word closest in meaning.

Our university is __affiliated__ with various institutes all over the world.'),
('0a0225f94c58f37c93f7460be65b48ee2b5edad0', '372d3b8f442b2fea3c07cd947b6d4bda', 'Choose the word closest in meaning.

Even when he was left with plenty of fortune, he lived a __frugal__ life.'),
('f6b0257ab801059faa3dc1b41ee0e3f2aeded8f5', '52671b4bf5d744c1f320ee59862df512', 'Choose the word closest in meaning.

Let us __assume__ that we will do the job honestly'),
('7446b3204a063329fc467d7ea04c29744cff37a1', '37ddf53a7bac67544af7058d80346d11', 'Read the sentence carefully and select the synonym of the underlined word from the given alternatives. The Television show was hosted by a young and __vivacious__ woman called Laura.'),
('3a61333c18ec294e11de740dbcc47c2965950e71', '9bd61f2479601691a12de6365d96710f', 'Choose the word closest in meaning.

Everyone revered my __austere__ father who was the high priest of the famous Shiva temple.'),
('efca427f0aa8a7e52557b815b88b76dff5614bcf', '89937ea9a17dcc78f2c524942ed39f86', 'Choose the word closest in meaning.

Can I please __request__ you all to stand up?'),
('294324c35273bbd6694e98292fd9e0b646088859', '1f46266d25469726f4ce9713b09fafb0', 'Choose the word closest in meaning.

They gave us the impression that Clara was a cold and __calculating__ woman, who was only after power.'),
('8a48769bd49d48631bcd6b8c729ce336d6e4a012', '8f366d7bec7eb6b45fa0d9ef3f56aa56', 'Choose the word closest in meaning.

It did not take her very long to __ascend__ to power.'),
('4c29f19cdd0881824b2f435f200418c99c40c17d', '1d63bcc6973f9a4eac938a1c9ee2fde3', 'Select the most appropriate synonym of the underlined word in the given sentence. He is just __jealous__ that he didn’t get picked for the job.'),
('c3c68c967be16422d72e9a6c154eea13f6cae751', '6838ff3b4bfd4431d47a39e6cd003864', 'Choose the word closest in meaning.

The sun was shining bright and __intense__ in the sky.'),
('6660ed2389f5ac495580d766dc0f36f7b05bfd6b', 'a8eb2b3892d74a11392c4c6a4ebda2db', 'Choose the word closest in meaning.

For Rana, unable to see a thing, the __parade__ seemed to last forever.'),
('0e2f7af74ff82ae4e6d860bdb6c069fec03544aa', 'efcd91550cab4e25829037fb5e834df3', 'Choose the word closest in meaning.

The removal of __petty__ restrictions has made life easier.'),
('2bc6f7c6993d5dca21813dc5f00eadd4613a4c3d', '4223c62b3c60938adb4e759890e52cd5', 'Choose the word closest in meaning.

My grandmother is fond of giving __homilies__ to all my friends who visit my place.'),
('1909c32c1d043bd6e47d3e7460c82d31be7e5b22', '7d7ff35f1237a2187655aba66c3e04d8', 'Choose the word closest in meaning.

A good critic should also be a person of great __candour__.'),
('890fcdf6c01d3eeea6be3853dd7b8e07a53d55fc', '9f2618eb46132f27506485cd8b64266b', 'Choose the word closest in meaning.

He behaved __ruthlessly__ with his junior, to say the least.'),
('2d4177355e0c8bea8e4be35264fc01f67fca15fc', '67130de0766fdc75843eeb873c87d2df', 'Choose the word closest in meaning.

Mr. Satterthwaite was __shrewd__ enough to penetrate her meaning.'),
('2884f4d000e55599759e4c33c1e8faa3a67b7f75', 'eaba14c49448b6d0fff707588f0db269', 'Choose the word closest in meaning.

The __cacophony__ in the theatre was too much for us.'),
('cecd3e3114cc737f601f0a8668df36c32819d7c8', 'fef98b56a05b9b46e2580464fd8e1a00', 'Choose the word closest in meaning.

Ramya is an __ardent__ follower of secularism.'),
('d3068ccd24fc9f85be229ba862feef030529d9fc', '614de1751f9b8ee3cf8a62872c34b585', 'Choose the word closest in meaning.

The environmental organisation issued a statement to __condemn__ the deforestation happening in the protected area.'),
('8f034d52f12b8c75024835238b9604d5b9565859', '935d2955aae089170ef4a70900f2f1d8', 'Choose the word closest in meaning.

The regulation bans any direct or indirect promotion through radio or television of __supernatural__ practices.'),
('fcf9e6e34bb83be014af12882cba26ed1b9d83a2', 'f87df0dc779a3e8a0976032b7abef5ee', 'Choose the word closest in meaning.

Mohan is __deprived__ of the opportunity to start his business.'),
('815c80fbb7c18cd93d9b0be73b63c8f83e97e94e', '0e4d46e14d764e582617061d69269bbf', 'Choose the word closest in meaning.

The new software offers a __plethora__ of features to enhance productivity.'),
('2ca16596c02afe5888b64d8f5b5c65e61030c189', 'f43cec6421556923cfc3555de861c7a5', 'Choose the word closest in meaning.

Those who desert their families do not always become __anchorites__.'),
('f266b5a5a4a5f80bee8806f5301dec468faad874', 'a4e9f5fa0d861bdd7ec13bb4d028d7b4', 'Choose the word closest in meaning.

O'' Henry''s short stories are read all over the world till now because they are __pithy__.'),
('a9fa8e901dff70f93c69d8617766e42730c3553a', '17fa7cd81ce75c5a8698066573a82c30', 'Select the most appropriate synonym of the underlined word. Ray was __cynical__ about love.'),
('4c9a35bd870b81aa709720dac3f3681030f63f6e', 'ff629a1121df1dafbd4763c97082ac28', 'Choose the word closest in meaning.

The girl was __manacled__ and locked in the room.'),
('2518c25397a68603a2579c05fdd4464338eefd1c', '9e5833a8c98f9a95796dd688adf62be1', 'Choose the word closest in meaning.

Shiya had more __grit__ than her other siblings.'),
('cd50285a4c45df3bec5af6234b4aeccdc3a1596e', 'd0be9c617b6f0e03e4c00739bc3577e5', 'Choose the word closest in meaning.

The politician''s __pompous__ rhetoric during the campaign failed to garner much support from the public.'),
('05d69ed320b02ee85a401b74da2ea01923b39bda', '7a56fbc1d0b9140a81cddc93aec20e41', 'Choose the word closest in meaning.

The guest was __heckled__ by the spectators.'),
('903d13602d7eca41383d60308abab67f4878178f', '26ec81cc9e93164aca2410cb1e14efeb', 'Choose the word closest in meaning.

A __colossal__ amount of money has been wasted on the construction of a new administrative building.'),
('5d48b1caa6cfe0005f1e244021358465e0af4a60', 'e1f10ae96b4bd346f98603bee26f2eda', 'Choose the word closest in meaning.

Caves like Ajanta lie in __perpetual__ darkness.'),
('9291620304b7f629ab05bba4d23afd0621aea445', '79109a3ab207c4422a545b5ac2491290', 'Choose the word closest in meaning.

The event, in a cramped space, was totally __bizarre__ in my view.'),
('515cc2a311eedb6cacb9aee73e36556f47a05654', 'baa843f5f3aea11740aee0bad4830f6c', 'Choose the word closest in meaning.

He was the __discreet__ boy in our group but more hardworking than all of us.'),
('e04cef53b0945623f859c7892c9e8580c3322db1', 'f8ca53eff02184a9d42e3e4ccdf7c3ae', 'Choose the word closest in meaning.

The teacher was accused of __brazen__ favouritism in assigning the grades.'),
('2f43c06bb6295bc444cf21f82c435ae9aa654444', '161085a7e541c63f34cb2469138baac3', 'Choose the word closest in meaning.

The ruins of this building do tell us the story of a __defunct__ organisation.'),
('59d9de11ecfdebd7689b2cdd250f2ad07e9067b8', '9fd5f360a32c78c1494014eac83bb167', 'Choose the word closest in meaning.

We cannot achieve success until these __antiquated__ policies are not amended.'),
('6d3b889679977bdcd62325b80d62afad0a9e529c', 'de85dbfd08603cc8e8ce0d785154c57d', 'Choose the word closest in meaning.

The doctors say that majority of the people who attended the fest are ill due to eating of __adulterated__ food.'),
('47a17487604d5788899b28f24dcbc98e86bbdbf7', '99cee630a104ff69652818e748a56e4a', 'Choose the word closest in meaning.

The __deteriorated__ building was declared unsafe for the inmates.'),
('3a625bb08fc587be4a57501317871da220aafa5c', '2655e17ab629513736362849ec5cc005', 'Choose the word closest in meaning.

Sometimes, she passes __sarcastic__ remarks on everyone.'),
('d9b1c418950225e786cdfad95ec09ca62de15cea', '6180556e8eff48bcfe2a7256d7501f00', 'Choose the word closest in meaning.

Despite having a lot of work to do, he spent the whole day engaging in __frivolous__ activities like playing video games and watching TV.'),
('48ff23204fe17e9f8b31c6028d4af20dea5d7495', 'd0554d383d2ec87acca75b8db62b912d', 'Choose the word closest in meaning.

In order to protect his identity, the spy had to __efface__ all evidence of his true name and occupation from his personal documents.'),
('5ec2688b7afc5d44bb3028fb4a38605a6eb02709', '98a30bfa7bb6a4b43e43c6489ba40c80', 'Choose the word closest in meaning.

Access to safe water, sanitation and hygiene is a human right-fundamental to everyone''s health, dignity and __prosperity__.'),
('a541f437f0bcdc533bfa0274b837eb60f06b80a7', 'cdc9a7ccce3223485fab1b7e844ca47f', 'Choose the word closest in meaning.

She was completely __baffled__ by his strange behaviour.'),
('a036b75ee9de4d19871887f96784fbb5d9c5e504', '06a2aa1427227570aa0d5dbdeb9b795b', 'Choose the word closest in meaning.

The decision of the committee may __mitigate__ the growth of the organisation.'),
('1d7ab94004bb03219987e661a61099a5178a4bba', '1d3d31a7ebf3b80ebba89ab9f2ed7579', 'Choose the word closest in meaning.

The children did not like the __abominable__ table manners of old aunt.'),
('a95c30f0c23f323eec951179ce6be9c4ff07ac6a', '316b70ff7ec40637e3bd9545267db3a6', 'Choose the word closest in meaning.

During lockdown, the government and NGOs tried their best to look after people who were __destitute__.'),
('2f9246b9fd9f5ff1e22bb6d257920ea78fbdafd2', '228b4cb83d3a4a9fc1854ae6178c2255', 'Choose the word closest in meaning.

The __transient__ rains have caused harm to the crops in the north.'),
('390683782d85cc8fbe4771d9265c98f718cf83f9', 'aaee3a1eb10bcf3f40a6ec2935610f22', 'Choose the word closest in meaning.

His __conceit__ prevented him from accepting any criticism, even if it was meant to be constructive.'),
('78028084fec806c7875a0663903e79d072cb004d', '14b0b0575c7bee8aea88a880151e494b', 'Choose the word closest in meaning.

I am in a difficult __predicament__ as I have two offers at a time.'),
('2c551462227f00166a7040849eb2c8b5dc26436c', 'e333186a3a128fd74f973c2cc88f3ae3', 'Choose the word closest in meaning.

Demand for water is also __rapidly__ rising due to population growth, urbanisation and increasing pressures from the agriculture and energy sector.'),
('5160c15418b1841a7661d1cd84fc83166995931a', '53924b4ceb49cde52d1083c31f145309', 'Choose the word closest in meaning.

The Sustainable Development Goals are a call for action by all countries-poor, rich and middle - income - to __promote__ prosperity while protecting the planet.'),
('6261e69aec9881eaff1958646f5cbac6f38f5de6', 'd7391e0a5ebbb9090df6ccaedca0fa5e', 'Choose the word closest in meaning.

Despite the professor''s best efforts to explain the complex theory, it took me a while to __decipher__ the meaning of the text.'),
('5b69d2631186f9245c2dc7d0fd8c96eeadf612a8', 'a53700ee82157db843ab81601098b098', 'Choose the word closest in meaning.

The COVID-19 outbreak has caused a global education __crisis__.'),
('37aac3711f9ac6cfc0ef400bf64bf4e61e63208b', '8b2dc17c3eac5946a574335a51931dd6', 'Choose the word closest in meaning.

The neighbour''s words always __tantalise__ us.'),
('e88042c077d8e165a2b58f50a1df2d493aa22c75', '50a5c7fe8850d6a939008b9523334041', 'Choose the word closest in meaning.

The chubby player was clearly told to bring his __corpulent__ body into a good shape.'),
('59a30222a6a4914acf187344dcf50e52758d5b0c', '5dc903a844c8bcd4cc6a41a63d502c07', 'Choose the word closest in meaning.

She became __frantic__ as she lost her purse on the busy streets of the markets.'),
('7b523ef3893fa06bd6cd8de6c991fe05d2956f72', '64a9e818e773289df6db52386f97ee86', 'Choose the word closest in meaning.

He lost the golden opportunity due to his habit of __procrastination__.'),
('8a31edf96c48f4921150e7a55b59facb366364ea', 'a28e695121518e0d7095682dbc1e77a4', 'Choose the word closest in meaning.

The __incorrigible__ optimism displayed by Aishwarya in difficult situations turned out her to be a favourite among her friends.'),
('d1c568a6dc8582705c7f7945e8fd64c49c87f3ec', 'e940e6338cd87ce9ead51c6e74f4283e', 'Choose the word closest in meaning.

She __detests__ capsicum so much that she would prefer going empty stomach.'),
('cb1eef202062f3aa48c8a8af004f8df8c345f9ae', '4d48e2548601176f07230b4c4750e851', 'Choose the word closest in meaning.

The salesman __yielded__ to the demands of his corrupt boss.'),
('32345c69dcf886385143bacf9a5aba2171cc0c37', 'c7ce9354ccdb9323ed842c256eda3cf1', 'Choose the word closest in meaning.

The case of Vanuatu in 2020 is a clear example of the constant and complex challenges faced by SIDS. It shows how SIDS are dealing with multiple crises at the same time and how COVID-19 has particularly exposed SIDS'' extreme and __interlinked__ vulnerabilities.'),
('7d1b083d2ba4309834cb39d7e6e73640b73236f6', '05ba71401c7a392c7ce09d647e4e359a', 'Choose the word closest in meaning.

The company was engaged in __spurious__ trade practices.'),
('7cbe15fa7dc48c2c1c8c7a7e37115a0545db253c', 'd8fc98d168c740f1b6abc1ac52c302a5', 'Choose the word closest in meaning.

I always enjoy the company of __respectful__ teachers.'),
('719687a26fd62fcf69de5e434b763a466cc1324d', 'a7190003122e5a669eccc4282850c7a3', 'Choose the word closest in meaning.

The government’s __utilitarian__ stance was appreciated by all.'),
('488cf0059b18f1720d59463a94b9b004e6e1bf67', '3696f64fb3135470ccac914dfc08cef4', 'Choose the word closest in meaning.

In the 2030 Agenda for Sustainable Development, Member States express their commitment to protect the planet from __degradation__ and take urgent action on climate change.'),
('d8f14523809340b0f6fe06898be07e3fe2444462', 'dbb8078b549c039fbe00c1152826a3f2', 'Choose the word closest in meaning.

It was due to __treacherous__ leaders that he decided to leave the party.'),
('51654288d01a5a37b9a529893c271286181ed10d', '478ae7712f5b9e16b19fe4c55f8f1f18', 'Choose the word closest in meaning.

The investment scheme had been a __scam__ all along.'),
('45b14df13e2c39ab2fae96ec82147739e8ed4d93', '0d7f6b9df62bdb03399916277523e497', 'Choose the word closest in meaning.

The hunter drew his bow, but only managed to __sever__ the paw of the wolf before the wolf ran off.'),
('8a5c833500884e704fc7c6ee2c6f7218d19a4e1b', '15c7146fb0ab462b3e78ee0e704d21b3', 'Choose the word closest in meaning.

She had the __temerity__ to call her teacher a liar.'),
('1dea4e048c91529e6870f260218e46944d21996a', 'b9f644509b5deee7a5f5b98d9d61dff8', 'Choose the word closest in meaning.

During the summer of 1893, Miss Sullivan and I visited the World''s Fair with Dr. Alexander Graham Bell. I __recall__ with unmixed delight those days when a thousand childish fancies became beautiful realities.'),
('a9fd1c9c17b4467ca53e3a1bf4eb2c3cb04a9cd6', 'f2d2001cbb5682ffa8816603d79c21a1', 'Choose the word closest in meaning.

The crowd __cheered__ the cricketer.'),
('7dc7240d6bfaf0ab70dd6b51084823d6c4f66616', '037c45afde32b7771d694813eeaee5ee', 'Choose the word closest in meaning.

For many, a warming climatic system is expected to impact the availability of basic necessities like freshwater, food security, and energy, while efforts to __redress__ climate change, both through adaptation and mitigation, will similarly inform and shape the global development agenda.'),
('573921248baf427743d83f41861b44604c1fcb7b', 'dbb8494359ef1e1e6bf8ec0392d6dd20', 'Choose the word closest in meaning.

The hot sun __enervated__ the labourer to the extent that he collapsed.'),
('a21424e6da5d71bb2e69d723fec3ffbe46fb0762', '2c5c2346fa637104f9a8c5f0e5332df9', 'Choose the word closest in meaning.

A strong man is a mediator between divine and __mortal__ fate.'),
('713747dd5e672d9b6840388d4e7d825c79830fbb', '99b5bafc503e059cb4c979ece732696a', 'Choose the word closest in meaning.

His __modest__ nature made all the difference.'),
('db14f390ecfa648e6fd0314de33ea3783f59717d', '6c3bc451c23478b567a89fbd940e9aaf', 'Select the most appropriate synonym of the italicised word in the given sentence. In most organisations there are __predators__ who take advantage over the meek ones.'),
('4ac56494f1c929f1ac83c7dbae40d1bf8ec312f5', '2fa4b120d1dfff7f8b6b3598aa2d0bfa', 'Choose the word closest in meaning.

I have thus far sketched the events of my life, but I have not shown how much I have depended on books not only for pleasure and for the __wisdom__ they bring to all who read, but also for that knowledge which comes to others through their eyes and their ears.'),
('4a1958601e13990cfd0769bbf359d917c38dfac4', '1a1d9c90c0582933b15015a573e53bb5', 'Choose the word closest in meaning.

The weather forecast mentioned that there would be a __cloud burst__ this afternoon.'),
('dfaf664e8ef355c5072916e55d76b0739e4075c5', '8f60ed96d4d4da85b9f1f999b5014522', 'Choose the word closest in meaning.

There were a __plethora__ of options available to the applicant.'),
('ba718202d89f1cf109af0af15d9a5bb0837f01af', 'dd697be9beb3dac782514cfc1f77e71c', 'Choose the word closest in meaning.

The moral values in this nation were at their __nadir__ during the autocrat''s rule.'),
('37f8b097c2dcf711ce4f446bae490546d216da1d', 'e59ddce52304589b4c4f6a0f2dfaabaa', 'Choose the word closest in meaning.

Biosphere reserves are ''learning places for __sustainable__ development''.'),
('c3d20cb9d09a90a52ca40e273d9d29650a4498f5', '979941ba0952da0cb4839948c748b865', 'Choose the word closest in meaning.

As far as possible, solid waste should be managed at the household level so that minimum waste is __delivered__ for management at the community level.'),
('d9b2c406d6a1bba5b1397a1f5f6b4e99af64ea3c', 'bd91d23f25b4e915f147b9c090da777b', 'Choose the word closest in meaning.

In the absence of miracles, my frustration __spikes__.'),
('9429851997586d76e02fb1e155ad0f8cfb0cb9d3', 'e8fd5bd4cb8339eb3daadc22740b64b2', 'Choose the word closest in meaning.

Paul Bunyan is considered a __legend__.'),
('5b3d1982f63fa0e539d828ab62754652f6dc9f98', 'cdec617ed6ca14c2cb5d9ad5ab17fbeb', 'Choose the word closest in meaning.

The story shows the importance of __self-esteem__.'),
('483e29ddad4e9475b6c30aca97328daf0806f848', '2022da66dcd314121d1f1b7b2331c04a', 'Choose the word closest in meaning.

Immediate __relocation__ is your best course of action'),
('4b1506b3ac5183482c28c6d204e8236824ee22a1', '085d52ff3fe5815629552994a455c298', 'Choose the word closest in meaning.

A sudden __gust__ of wind hits the window'),
('8c008e80686baa04dba0458a3fda7267b427d9ca', 'd5d23b2a332dc421dd23ea3de21ea7d5', 'Choose the word closest in meaning.

"Little Red Riding Hood" is a fairy __tale__.'),
('44e8083c480db15edeab225984710eba3d9e1685', '373210db4ee6e9ac9908502a5c05afdf', 'Choose the word closest in meaning.

There are actually many different __versions__ of "Cinderella."'),
('c6cf4f069a96cbef4c02fb76fb403ea7c04d2ccc', '4f4ce555452df368e46ec4da22a5bb38', 'Choose the word closest in meaning.

Narcotic drug addiction is in __vogue__ these days, as it is the most popular form of substance abuse.'),
('9cf221d3e334096ef72ed68911a26ae22d11dd28', '15a08c9f93e6297d5b5bd2df0fe75622', 'Identify the pair of synonyms from the underlined words in the given sentence.
It was a __fairly__ __foul__ __day__, as __omens__ could be seen in __abundance__ from the __threshold__ of his __border__ town ever since the __dawn__ struck.'),
('d9f94a1353c07d5d1f8a7ea7d2baf0130dfc561e', 'bdef366814a86f9d20789c9f6d602dbe', 'Choose the word closest in meaning.

Even though James won the election, he has not brought any of his campaign promises to __fruition__.'),
('43e29c4ef979a1bc9f7de7150c13d0bead92345d', '9f3ae88c5d678cf0796003aac12f2e9c', 'Choose the word closest in meaning.

The __sporadic__ instructions of the invigilators distracted the examinee.'),
('64ab23719d37c96a35b4e1ea5c2cd5d7976895a1', '058ac5c1d0ab0c429ac007f4959fba38', 'Choose the word closest in meaning.

Even though Margaret had already eaten a large meal, she could not resist eating two slices of the __delectable__ pie.'),
('c3fc80b9f2b6dde42ca22be21b5630f0b8a602a6', '469849ebb5d6ae7154b41cc12eb78a98', 'Choose the word closest in meaning.

The present paper throws light on the __nexus__ between the academic performance and mental health of children.'),
('7d0269f36d501427faa7863cd34363643b7474b7', 'd078ff87e889e268ae45f0571c6c06c3', 'Choose the word closest in meaning.

Rahul was sharing some of his childhood stories and they were __hysterical__.'),
('fad7f9eec99065856ac45bb9ad4c8898ffc3bdd3', 'f64b69cef976dcffbbb040fff0107627', 'Choose the word closest in meaning.

The celebrity was __inundated__ with birthday wishes from his admirers.'),
('533b5ae21d401bfc7ca53786591fbbc56bdb4681', '2269dc6cf36d282bc469c6091a3d366e', 'Choose the word closest in meaning.

The audience was mesmerised by the speech delivered by the __vivacious__ lady.'),
('f0fad749b061bd06a3384a13c9870de2d13253d6', '4aeaa619e1c7864707afeb9378f64fa7', 'Select the option that is similar in meaning to the underlined word.
The president''s concern for the homeless people was __superficial__ and ended as soon as the media left the event.'),
('4dda092380833b494d846bb23122842164839b0f', '26fdc38ba0142aa0fe482a78ea75d12b', 'Choose the word closest in meaning.

The students have decided to __conspire__ to steal the test papers.'),
('c58da88708d0606a01d03e4426736de2d4c20a37', '75006b10ad7a10b9de2b03d349026c09', 'Choose the word closest in meaning.

The way Sheetal __imparts__ knowledge to her students is really praiseworthy.'),
('51368f2792221f91841191d165d3f7df81236058', 'f54114e5e50ba6287e9b82b80d723879', 'Choose the word closest in meaning.

The wrestler __retaliated__ the blow that he received.'),
('f8ec838ac7ff579663f0195045cabb6a80dfd377', '461e9319aa8813f091463a7288733a43', 'Choose the word closest in meaning.

The professor refused to comment on the __erroneous__ description of the historical events in the journal.'),
('6636fcbc4afb2aa5b964bf88f5864312eb45eab0', '05d3b8c23a608f6b5ae8573c00392f52', 'Choose the word closest in meaning.

Iyadurai Solomon was a great teacher because he __instilled__ in all the children a sense of their own worth.'),
('60d2bed67072d90bf28ec8145ec04918f49674d1', 'e28c075d1673196784cde4d2525f83bd', 'Choose the word closest in meaning.

Try to be __frugal__ with your hard-earned money.'),
('6d521e629deebae83a7619408abc4f59cb96605b', 'ec5c96c61b298ad51aa67cb970366a2f', 'Choose the word closest in meaning.

The fraudsters __hoodwinked__ us and took away all our valuables.'),
('bcd5f82abac38442b09f57c2dd0bdd08d380d813', '3043220468838829696d28ca5e6048b7', 'Select the most appropriate synonym of the underlined word.
Although Edward had noble blood, his __ignoble__ qualities made him incapable of taking over the kingdom.'),
('afd73796cf034950e3df6005e7a1a011583e7347', '0fc7060ae9a9e3ce040b6cbbfef4cb1f', 'Choose the word closest in meaning.

The young fellow was innocent and without __guile__.'),
('fd8f1e5e53873bf6b195651ae73aded6c92a0f90', 'b7f9c63e71c184fef87829fabfd6737f', 'Choose the word closest in meaning.

Roads in villages during rainy seasons become __muddy__.'),
('149180072415fe217256e22e748ed32978439a7f', '0798118a6c895256355b220feee581ae', 'Choose the word closest in meaning.

The efforts of the doctors came to a __futile__ end with the death of the patient.'),
('e7acbd1a425c146aee83d6b2ca0798bfa5438970', 'caa01dfce97ee9755de850ab1e67332e', 'Select the most appropriate synonym to replace the italicised word.
We also must do something about our mental and physical __lethargy__.'),
('7325cb9ae1582e9bd8da5c4d1d5ccb6355aa1e12', '72f9474022d25174c8ec617ea85fa4ac', 'Select the most appropriate synonym of the highlighted word.
He __imputes__ his ability to play great football to an inspirational coach.'),
('7889e35c178db9e6ae8e8b059e9cbbf6d6b23576', '3b4df17c08fc81baaad8c8a8b2598d4a', 'Choose the word closest in meaning.

Ideas are present in the __consciousness__, which when released and given scope to grow and take shape, can lead to successful events.'),
('1672b877888784fb3c81a0fcb7e5e8da6377e5c0', '25d9cbc67f557b14f2c24f4b0ba24658', 'Choose the word closest in meaning.

The discovery of treasure under the Bermuda Triangle is probably a __hoax__.'),
('de12c2dcef6189a82cdd74b8e6a3d6dfbd18c5bf', '18a81ffe8c4adeb3c4463cfb861fee0b', 'Choose the word closest in meaning.

Dr. Brahm Prakash advised me to take care of the performance degraders and cautioned me against seeking __optimal__ performance from the participating work centres.'),
('112ea708ed14f24e8e9fbb88f896c3d5235aaaae', '3968331a1135bb4ebe2fc6cb7521350e', 'Select the most appropriate synonym to replace the italicised word.
The little girl had __obsequious__ manners.'),
('f343368e5623e2908c7c929b91e7e603cdee0a7e', '462e6ce8f09008fad53155a21c41ca7b', 'Select the most appropriate synonym to replace the italicised word.
Sneha opened the cupboards and glanced over her __meagre__ supply of canned goods.'),
('9e983ae940aa13e61238d3a62e99f3d7b048e32a', 'a7e939c661aaec6fd3ab3694e9d23c4f', 'Select the most appropriate synonym of the highlighted word.
The crowds gathered were __partisan__ in nature.'),
('102cebe9b38835351e2dd754978f3d8174e2c880', 'e5f6c32cbec0c87f67b9f775f986aa83', 'Choose the word closest in meaning.

She was a brave woman but she felt __daunted__ by the task ahead.'),
('b8dfb43858000af38277d4e28307c99395c416b9', '693eb43a384b38f08595d2216be0608a', 'Choose the word closest in meaning.

The scene of Ratan’s friend’s bike accident remains __stamped__ in his memory.'),
('6ae9218dfcc49ab491cd3dd000cb10c8b85ebdbc', 'e42ff0907ab7ddb33877d0cb66003d53', 'Choose the word closest in meaning.

He appealed to the laws of the land to __vindicate__ from his assailants.'),
('72377e3453eda800988918952acf0cf02cb9ab01', 'de14f73f1d4231098e3f54443748b9f3', 'Choose the word closest in meaning.

The eagle seized its prey in a __tenacious__ grip.'),
('f5753e29d5bc0b540b9e38e09956d97cf45b8a11', 'fd911d8f8dd17c8478ed072e5ae4f59a', 'Choose the word closest in meaning.

They saw fit to __banish__ him from the party and exclude him from the election campaign.'),
('ae96b3f4c4abf0966ffb9dd8e0ad700b16b2f48b', '6c1aa0a1ed92f64275ed0e2b6a9f5ecc', 'Choose the word closest in meaning.

The laws are strong but never __enforced__.'),
('5f1b54a481cff8a9d9199524ba5bc342f40d4921', '374c382840af50c18b621b8d33cbdcb0', 'Choose the word closest in meaning.

I may sound crazy but I am not an __imbecile__.'),
('21b2ed3673d6619dfccc1c4d7cf4816491a76304', 'cf56813650821962158f2e57d5abf548', 'Choose the word closest in meaning.

This style is ideal for men of all ages who wish to convey a __dapper__ look.'),
('2e6d7f57ede6b2a9ce02c67b557f8228b742f68d', '13468de4319ec5c86ead95a05a37e1bc', 'Choose the word closest in meaning.

He was quick in his anger, but easily __appeased__.'),
('7fce9dbf405373f2f0f6e0791e7ed688894f3d14', 'c3aab695b32d2b0bf6f5c9a3de155c7b', 'Choose the word closest in meaning.

They are __perceptive__ observers of social groups.'),
('9de2b8a5d18fa32e2afcfceb4e19ef4adb74ebe9', '9e43d36efa70102d3959ec53204acc99', 'Choose the word closest in meaning.

Both songs have been reworked giving them fresh __impetus__'),
('d66ce6b48ba5a617aeb2f7acdd40ade1912183a9', '1faeda9fa4a77fb7a3d345b6daeab0a7', 'Choose the word closest in meaning.

The archer doesn’t get __perturbed__ easily.'),
('8b22fac705d2d41afab1e12005d0743e03b0e566', 'cc5210084c0dfc6f8ebeae4aab3f4c91', 'Choose the word closest in meaning.

Police fear that terrorists may try to __assassinate__ the president during his appearance at the summit.'),
('276320fd4f1477d473c2bf5aa152e1f770b36a5e', '1e0d936d0eb1be56c78c1831f118b4cf', 'Choose the word closest in meaning.

This is __credible__ information provided by the informer.'),
('cf15e82d3b035e0bce08e6b4ce311550f23e5a4e', 'bd0d1cb6cf35867535340f8087be0e72', 'Choose the word closest in meaning.

The headless monster winked at her from eyes embedded in __pudgy__ shoulders.'),
('1a7bc729150c8bb1bb286fc9ce6d64288915182b', '87c523666bc75a0e7f0a039a8558320b', 'Choose the word closest in meaning.

The __litigant__ wished that justice would prevail.'),
('702924bd0af836d522fd7908e1d759aca506c1df', 'cb82925ec3bc64246f2745d8f3748983', 'Choose the word closest in meaning.

His strategy is to __protract__ negotiations until the enemy are exhausted while assembling the forces necessary to crush them.'),
('e9a64c846615c65cf772c9a861200ecb32673ef0', 'b367a774046a2dedee37976f4df29b35', 'Choose the word closest in meaning.

The __divisive__ politics of this nation has led to its downfall.'),
('2f4cbafb99ca331d954b5947a8291641d65735a5', '95d0f44b5c5cf044b97a0fc5c55864d9', 'Choose the word closest in meaning.

The black marketers are __hoarding__ large quantities of groceries.'),
('0b01cea74a493fc09c81ddcd716f807aea3ee51b', 'e15e82d2f9213750968274a170400e21', 'Choose the word closest in meaning.

In his youth, Joyonto must have been __startlingly__ handsome.'),
('bb244f520eaa2742ed7d66926f59965afdb2cf4d', '5a0f1048c03318c63dd9a07ba3980145', 'Choose the word closest in meaning.

The patient complained of __giddiness__ after surgery.'),
('073ee7a6a8bdc31b6373a3a0df4d480caaceea4a', '6c43c1af95adf1be6743a30b5047eaa4', 'Choose the word closest in meaning.

His __perverse__ thoughts were very disturbing so he decided to try seeing a therapist.'),
('9c1b283e731db38c7bf45afeb2ca44a1051f6de1', '43d50af71082f6a03e87c878fec48d85', 'Choose the word opposite in meaning.

She looked tired and __sallow__ after the long day she''d had.'),
('6e548114990ffd263852e84e705c7e03d2bd6264', 'b6d3241ef4a4584654917baaf0deac83', 'Choose the word opposite in meaning.

He was very __inquisitive__ and wanted to know each and every detail.'),
('7beb9a52cad4532cdb0c4ebd54ed8ae14b53ad9b', 'f5ba79d97cf27148e0e7e44b3840b002', 'Choose the word opposite in meaning.

The explosive used is of my own formulation, and I can __vouch__ for its efficiency.'),
('6d24d79203f39a08de36290418c2073561a9cdd1', '45cf94d1413da7249bc13910a328a115', 'Choose the word opposite in meaning.

Elisabeth stood at the piano, which did nothing to __allay__ his anxiety.'),
('28d20e027bce0f85dd7fba3d29937baff5922abc', 'bc34523fe3e6d15712a7ca852ef66468', 'Choose the word opposite in meaning.

Their sporting achievements at the highest level are being __utterly__ ignored.'),
('0b523c7549af110ba81b9b7263b79fb76aed0ddf', 'fd39fed59fd1dc04a1c1bd333d7dcd65', 'Select the most appropriate ANTONYM of the underlined word in the following sentence to fill in the blank. Most of the land near the town is __barren__, but the efforts of the farmers have turned it __________ .'),
('e4a25049deb76878cd5e8d0841eed8a8800286d0', 'f992b099c100606dd002816256e11e88', 'Choose the word opposite in meaning.

He was very __cruel__ in dealing with the students.'),
('7ca9aa92c816c7bfdeb55915e1e5f836dd270878', '2f38f990d69b05ab5248945edb167516', 'Choose the word opposite in meaning.

In Shakespeare''s The Merchant of Venice, Shylock''s connivance aimed to __jeopardise__ Antonio''s life.'),
('e6670bce61cfd6a1368e5ffe0e5cbe8eff694262', 'dd41ed6bd5a2f4870398c2a09d9a188e', 'Choose the word opposite in meaning.

His mother never held a __grudge__ against his father.'),
('39d4c18a04023eeacc83e2c9aa0f46ec2c52fff8', 'b052d85d6e89850c6b769248b21ea819', 'Choose the word opposite in meaning.

The war was followed by a long period of __prosperity__.'),
('899de98e7e02f9a8a5007f2f80fcb4a946075f3f', '74f5b79044387eaaf1a44b1066bfb714', 'Choose the word opposite in meaning.

If someone __babbles__, it means that they talk in a confused or excited way.'),
('d1d5816973218fc34f49d7c6e78a01364353a790', 'dde3801e13ba98a355e260179c7992b6', 'Choose the word opposite in meaning.

Feeling __discouraged__, she finally finds the motivation for pursing her goal.'),
('157b826b9fd07654064318a13efa670fff786d50', '4f08ff09dc11ddd4fd13b0ee97cb95be', 'Choose the word opposite in meaning.

We should plan our actions __judiciously__ before going to war.'),
('8fab073e270c8686f5ca48e1c48656c45c441b70', '56de41dc9b72f2801b85e5944189f362', 'Choose the word opposite in meaning.

I __refuse__ to let anything come in the way of my dreams.'),
('a3e75c21194e1379b89079c313b60b1f585d38a1', '5cbe03a94507496986ccb8d00e403afc', 'Choose the word opposite in meaning.

The movie''s plot was __predictable__, with clichéd twists and turns.'),
('afba33b4096c09a03e8fdc735e0f25249e14d0a6', '76590e8377861c8a5ad7eab8655dac72', 'Choose the word opposite in meaning.

The patient was suffering from a __chronic__ disease.'),
('ffb596993e88079c991afb011c7e17ebe20542e8', '947de7f55074c2e714501f7669cc6ae5', 'Choose the word opposite in meaning.

Many people fought to __abolish__ slavery during the Civil War.'),
('6eabb85607578d141254af804b83d81ad1b50780', '37de6175d58b3dfc131eaa6e7fab1a00', 'Choose the word opposite in meaning.

The appearance of most of the animals in jungle is __deceptive__ in nature.'),
('460b21a02d445ee6bb1b71a09f7eb99ed9115f48', 'd206259ac333fdedcd589c69d1992ab7', 'Choose the word opposite in meaning.

The long-standing __feud__ between the two villages was settled due to the intervention of the two chiefs.'),
('b29bba7d974b13052a1fea2371cf5389e0f3cec0', '41e6750040c2e1e3edefac570f277c6a', 'Choose the word opposite in meaning.

Despite his __annoyance__, Rahul knew that rushing the delicate process would only lead to mistakes.'),
('af98cce5dad9ec9681d4e956e95bb1df64153598', '37c4ede37243300674026d208909d233', 'Choose the word opposite in meaning.

Evenings get __dark__ very early in this cold weather.'),
('2f71ea2585e2fd045340247da8f9d0c33d8b7186', 'b1c4d1f0dfd13764c997d0cc6a91616e', 'Choose the word opposite in meaning.

I love the __stunning__ view of the mountain.'),
('b519c97023a963c43608dc66e505b25ca8ad6630', '87f40bc3cf6158ba5ac70b8dc40ed8fb', 'In the question, four alternatives are given for the underlined word in the sentence. Choose the alternative which best expresses the opposite meaning of the word: It was as if the newer hybrids had an __insatiable__ appetite for chemicals.'),
('d399617e5e2f511c4bd1b747f5b2bb91bb20a1c7', '9a5962cafdb6eb0189ecd38ba79b67d1', 'Choose the word opposite in meaning.

Lady Stranleigh continued to smile at him __brilliantly__.'),
('dc9a2950a6b48b53a885dcdf9edb0d98802baeca', '4f47f80a9b655993fa0239e81feb64ee', 'Choose the word opposite in meaning.

The teammates made several __jibes__ at the opponent team members during the interview.'),
('618ab9f920d38366bf3ddeda0b55b1065797f4e3', '6a03d00b507e9246a8333d0ae50168c9', 'Choose the word opposite in meaning.

Her behaviour was so __ostentatious__ that it attracted the attention of everyone in the room.'),
('442274de593acdd2b8fda23d3d80479c30863da9', '0c502f5db33aa12ae56d1daaba739971', 'Choose the word opposite in meaning.

Her remarks were __relevant__ to the discussion.'),
('c7a642999d0bf5a14edac4d8ef8981f083875520', '548f03b6e06bced1fb6017c25112039b', 'Choose the word opposite in meaning.

I heard his suggestion but I am quite __unsure__ about the risks involved in it.'),
('b79e88dc0b6dab7908f62baaf49e9fa24071abaf', 'b82359f705403f84b9ae091006d4f6ba', 'Choose the word opposite in meaning.

This library building is very __high__ and has 25 floors.'),
('0d1467a39a0cd0f2c4ba4a8ff837050f8039fcca', '8a9d105f2124389fe840c85f731139f5', 'Choose the word opposite in meaning.

I do not have any __access__ to the information in this matter.'),
('c7e3360c5680230d3c11ffd285ac64cdcefa3c12', '78b2476ac3d80f34c40971abc1ec16e6', 'Choose the word opposite in meaning.

In front of the big screen, this behaviour is generally considered __taboo__.'),
('200008f19a5139223511cf94bb65a86578a9c5d3', 'e126f802da0d20c48f0116162ec1035d', 'Choose the word opposite in meaning.

How can you be so __joyless__ on hearing the news?'),
('6e3759d098ab8237fafe9b42aaed01eba1f8c423', '54565d64e12c75ab3d5f944f500b6e39', 'Choose the word opposite in meaning.

Would you please __support__ me for once in your life?'),
('4cbdc67ae8faaeee0baf05a923cc69147568aa3d', 'a5d6f07e4f720a52921d17cd99dc28df', 'Choose the word opposite in meaning.

The committee __deposed__ him from his office.'),
('2b7fb718367dcb58aed4d449a377977fe2274606', '9063792a750d336fb4e92c09a030fc91', 'Choose the word opposite in meaning.

The rocky terrain made the hike difficult and __strenuous__.'),
('e200589dd2deff875b7b05664189efae3667aea2', 'd4dca58d8b29d5e40d904d825555cd7a', 'Choose the word opposite in meaning.

Language __interacts__ with all aspects of human life and society.'),
('33628be44de0a49d3738340df85c507096e54cd6', '4eb6e7aaee98b9366f88e8471d9d2038', 'Choose the word opposite in meaning.

His opponents viewed him as stubborn, dogmatic, and __inflexible__.'),
('23973a7259e7e442b0d5f7ba60d7603590bff24a', '7fad39bbaf514b63603c18b001e4562c', 'Choose the word opposite in meaning.

A person can be friendly, __timid__, clever, or fearless based on the context of the situation.'),
('8ac79ed6d70b1ad865c9ff0bebe3b25b0b62f3f2', 'ef8b57aa154399f19c1e751c16f321a7', 'Choose the word opposite in meaning.

It is no exaggeration to say the Hussain Sagar Lake is an __integral__ element of Hyderabad and Hyderabad’s history.'),
('b4a3e7d18096f281f02ce7dd623d2fc2399ed72e', '197129067f77d1d7282acc48dd64e3ac', 'Choose the word opposite in meaning.

The organisation’s __furtive__ actions must be taken into notice and dealt with accordingly.'),
('2293bc172fd8840b123805f9004437bf8cb5fec9', 'cba96146f530aa2f43e3b97d06a1533e', 'Choose the word opposite in meaning.

Prajakta is a very __vain__ girl.'),
('b2135478564fd44cf8771f1cf05ade27d823fd00', 'f8bc6adab45fb3f180cbb0acb202f495', 'Choose the word opposite in meaning.

Ralph’s condition __worsened__ in the hospital.'),
('bce46354c3fc3a8ff0f80eaacca353e338b6f885', 'eabc3a916da795dd0ca98925e224c36b', 'Choose the word opposite in meaning.

The __dearth__ of governmental policies on the basic rights and comforts of the impaired population leads to low standard of public life in a country.'),
('05874600286b270b8b9f06921bac99ea461ed61d', 'eadf30bb3edb7a1df1706de57134d6d4', 'Choose the word opposite in meaning.

The __equivocal__ tone of the Prime Minister in his speech caused uproar in the chamber.'),
('2a384ab2770520910db9cfe45a74a2e1a09e1269', '668be4d2c6eb67925d130106ffb6da27', 'Choose the word opposite in meaning.

She was known for her __refined__ manners.'),
('aaaf5b952cbf4d571ba5fae95708da38b60d90b0', '1e824248879a135f86cbf76c95f67865', 'Choose the word opposite in meaning.

We should __desecrate__ our national flag.'),
('643e3de6e937ae4b4fb10ba784ce51ef576b0259', 'f433ed9f43dc893615270a9acbe57571', 'Choose the word opposite in meaning.

The truth was __revealed__ in the interrogation.'),
('18764ee567faa622108755c2398fb1bc81fa9468', 'b4d4fae1a18a6bee57511c6ae0826585', 'Choose the word opposite in meaning.

The plot of the novel is very __dull__.'),
('b3b9cf313a11dadadf86657f522bf250c0b1c4cd', '37ed0def863583ecaebf134b7fb815db', 'Choose the word opposite in meaning.

Few people turned up to attend the __tawdry__ promo of the new movie.'),
('db1244453763dab092c23dc82d1cf22d7f11d797', 'f2ffc353a786446758a43f9b1687b88f', 'Choose the word opposite in meaning.

The __upshot__ of the consultation with the doctor was an operation scheduled for the next week.'),
('b9a3e0e07c64187efaf8a92db75ee62e86e27b19', '729ca87e475347f7d098664b951b1331', 'Choose the word opposite in meaning.

Anthony Trollope was an __industrious__ and disciplined writer.'),
('51117a0c55f3ca46d40c2f4fe7bfde7109c39456', '51028642fce279e585b61e7e27190596', 'Choose the word opposite in meaning.

Please don''t touch that, it''s __flammable__.'),
('3958a9f91aed7f4d7069149392bdca253d54751f', '278c6278b06c5fed73b633f0986fc0c8', 'Choose the word opposite in meaning.

You should never visit her without her __consent__.'),
('d1a6a49733c5a2d6a26a20e08b66c837ecb67037', '6913330b233f8664dac05d28f22446f3', 'Choose the word opposite in meaning.

My most __vivid__ recollection of that summer is the ocean.'),
('7474d10ea1cb4b02d02ee04c1a374ab8e459567d', '7f3997b47a82d3cfcc3fab09fb8ffb6b', 'Choose the word opposite in meaning.

He tried to __improve__ the working conditions in his office.'),
('5fa728e4bd493e0714e0c0d069ef4168e663947d', '9d1a11a1b233a059caf423246721e6eb', 'Choose the word opposite in meaning.

This makes readers __contemplate__ the motives people have for performing acts of charity.'),
('53facae56e8c3de474564de091e84e289a51c829', 'f3d62239b99dc38012d8877600800276', 'Choose the word opposite in meaning.

There is also an increase in __juvenile__ delinquency.'),
('0e0244cd3b3ce9336a995156327770c8af4955e8', '92ad1e8e977d95848b078cb71345f7c5', 'Choose the word opposite in meaning.

I have keen interest in reading the mind of those students who are __boisterous__ at home but on their best behaviour at school.'),
('a4fdf73e98b811ca063d77a83c341c107d83c836', 'e92f4f43a623aacf613999b611839009', 'Choose the word opposite in meaning.

He purchased very __cheap__ dresses.'),
('aabebe01b0256aab871a6527964b3dbdcb3d3c0f', 'd3f2e67e1c1437f60cd5fa08df95c087', 'Choose the word opposite in meaning.

The growth of the cell wall is very rarely __uniform__.'),
('37929b2bc93396db9f9a10394574696336926c7a', '6af436636585c774c5e94fd2ad9d7f30', 'Choose the word opposite in meaning.

The performance of the team in the lost match was __dismal__.'),
('b53c4a579769eb4210a9615ae331434cfd46f68d', '533a7129d84a881e05f5fa034008182b', 'Choose the word opposite in meaning.

There is no __transparency__ in the procedure followed by the company.'),
('d840d2c06eae724e3a1d6ca61c32fd8275473ee4', '346f85e4cdd6323b16f721638c5a0130', 'Choose the word opposite in meaning.

The news gave him inexpressible __ecstasy__.'),
('bd4e4cd2f6e1713ebe115bd1a12214d1c766b748', '67c1bf3ffb68c80d5a9f293d8e33e210', 'Choose the word opposite in meaning.

He feels that wealthy people view him with __contempt__ because he is poor.'),
('0c9ed461a4bb817aceacfd4002461d3bc7668fc3', '3315316373b5d0333e76871283afaf9a', 'Choose the word opposite in meaning.

The vendor said that the apples were of __superior__ quality.'),
('fd1352d100406f2bf30e2d528771e6e7405aaa53', 'eff521d33b2ef030a7f600f8cf2ca8cf', 'Choose the word opposite in meaning.

As a punishment for his __betrayal__ to his country, the spy who sold secrets was sent to prison.'),
('f572fc465c912d8a0bb9116c1ff35cc6eb34459c', '59f00cd8802d7e6e61240bcdd8369fa5', 'Identify the most appropriate ANTONYM of the underlined word based on the context of the sentence. He gave a __haughty__ consent without honouring him with a single word.'),
('9d224ae10ececdcc94d9f83f710e8a18e79d0ae2', '8af76807a8d20021d6d76c208c670c80', 'Choose the word opposite in meaning.

His grandfather was quite __grumpy__'),
('bd50698cdd620dfa7b0433b9f9af8d6ac79fa39e', 'aa41c82c38c2f413f298334e160990e6', 'Choose the word opposite in meaning.

It’s very cheap to display wealth by donning __gaudy__ dresses.'),
('afcad59adeb7cae38689fed2dc3d159bcd7beea3', '9a8c8162e0c1cba210e9d7880b4f5023', 'Choose the word opposite in meaning.

The CEO called for __compulsory__ participation from each employee.'),
('0f4fd666b4b0e54f11b86f5b65830e15a6ec3b69', '1ce4b72ac7eec5cf97ac75e1d5412a9b', 'Choose the word opposite in meaning.

She was asked by the elders to wear a skirt __covering__ her knees.'),
('90b7e925a38340e0b5cefbebf8920ac900bf6784', 'a1be638caba861b41e590e4f3e6acc28', 'Choose the word opposite in meaning.

The company has to be able to __compete__ globally.'),
('be2dc0f0e4ae1652798dc3c6a9eb4b338fdd90a0', '9ffae36333940d1d2694b5681636dd0f', 'Choose the word opposite in meaning.

William Shakespeare is considered to be the most __celebrated__ dramatist in the world of literature.'),
('fd433f8b0041fa3ffefaf8f7fabdf3454f8cbc91', 'f9f62c7c969b67ae399dddbc6f8562de', 'Choose the word opposite in meaning.

The army __advanced__ into enemy territory.'),
('d2be5db211e1529d1d447b521de1f5054d5893b4', '5322fcdd12f2a9ee278665f92468ed15', 'Choose the word opposite in meaning.

The poet was lost in a __reverie__.'),
('8d983ef51baae529a35a4ecf3b5d205500ad9d20', '32fe2c4d23e501d0cfa3b92aec9dbf44', 'Choose the word opposite in meaning.

The encounter made the audience __squirm__.'),
('50f2f639ed2f82dc9a0190e8c810deb17d935bc3', 'f03d59297007194cfa52e4853f9e3e19', 'Choose the word opposite in meaning.

The coach was __optimistic__ that Ronald will play the quarter final.'),
('f8c46cddca369ec62a553b2c64f65686a694fa91', '31df26d4a894074934806ec2b6098dde', 'Choose the word opposite in meaning.

Harry’s behaviour was very __blunt__ during his school days.'),
('6293021019569687b07c53e806382b6dc631b847', 'de3ccfc0b8a689a8816620985bc2dd09', 'Choose the word opposite in meaning.

Because the politician made a __candid__ speech, he earned the respect of the voters.'),
('1c84ed204ae9631ba59137ce551f61114bb16c02', '6ff58dada67cd53e68b198d8c8d240aa', 'Choose the word opposite in meaning.

The stone was also said to have __occult__ powers.'),
('16e6bb72582e3cb6cb38162aac1d2f55085b0c85', '03571c030f7220f70ad1ee8aad84c1f4', 'Choose the word opposite in meaning.

His father warned him not to use __vulgar__ language at home.'),
('03aba5058001dd169e6458853bee3b8df83a66a3', 'c8e248309c1deaa7aa51f09cd9dce137', 'Choose the word opposite in meaning.

His __feeble__ opponent was no match to him and ultimately he won the challenge.'),
('1f3610dbbebcdf53eb01fbec6dd4ac0209c37b55', '2f75fc3e5992083efd941b6b8c4be4e0', 'Choose the word opposite in meaning.

He worked alone as he did not want anyone to __hamper__ his project.'),
('71befa553b425e19872fa6becb2b797e310b35e0', '3315316373b5d0333e76871283afaf9a', 'Choose the word opposite in meaning.

The vendor said that the apples were of __superior__ quality.'),
('0f88ce25b045e030997378a9f68d01c851bcbba3', 'fb444809c58820e1b8741509711b81d7', 'Choose the word opposite in meaning.

The athlete looked __unsettled__ before the race.'),
('5eac74b2051645838b863b23c0553b340993d7de', '9e87675acac6821d1319e1e3d64ed175', 'Choose the word opposite in meaning.

I have left it to his __discretion__ to accept or decline my offer.'),
('2fdbacbfbd63bb1005775d5860b428593c074dfe', '37dd1c32b37ca1b51cc7542f598be27a', 'Choose the word opposite in meaning.

The worker is known to __exert__ himself a lot.'),
('9af5fc68d2ec6f91ce530c86f9d3b155339c7703', '31edeaf654fe2f831272078c324011a6', 'Choose the word opposite in meaning.

__Confusing__
The stars twinkled in the dark sky, guiding travellers on their journey.'),
('c4f6baf45a41755d00d821dc973af2cc7b428471', '5d577fffa33b66ba16626ab5ee2870b0', 'Choose the word opposite in meaning.

The speaker delivered a __profound__ speech that left the audience deeply moved.'),
('58e9312a8a7195d964defcaf074568122c508400', '9ae197e2af68a94a8b4c56cdc3ffa282', 'Choose the word opposite in meaning.

The repetitive and monotonous task of data entry made the work seem incredibly long and __tedious__.'),
('f52761db15a346c686a5920f4f3beae577f6ecdc', '9ab3f7e751d27449b0c511470b87ebd3', 'Choose the word opposite in meaning.

Well, what if it is? You are not afraid of anything, you know,” returned the boy, looking __wicked__.'),
('488d9d5ffcb8ba7f8773ce70c9a9337f89e279e5', 'a2d5d2a278f6cbab48ab32d0c47e09fc', 'Choose the word opposite in meaning.

Indians tend to be quite __conservative__ in most aspects of life, particularly in rural areas.'),
('e1dab9069b4532659a9ddce379302484a068c059', '36140bfd988eabc2fde80008e3f263c4', 'Choose the word opposite in meaning.

The arrival of spring brings an __ebullient__ feeling as flowers bloom and the weather warms.'),
('4f2a8b004d664861509691be271c0ac75c7eb8ac', '5bf1d3059d01bafba71903d7644e0b9e', 'Choose the word opposite in meaning.

The government is proposing to __incinerate__ cattle carcasses at many sites, some of which are in populated areas.'),
('939a79cb34c1391777a524fdeb6177a16c064ac5', 'bbb378be2956af213fe215cc6f20a9d1', 'Choose the word opposite in meaning.

The brave knight set out to __vanquish__ the fearsome dragon and protect the kingdom from its menace.'),
('7e8745d02c4d4aedbc6f355d48ced9b1704c79c0', '684e61d4c1bed971c8fca484442ca235', 'Choose the word opposite in meaning.

The door was __ajar__ and a faint wisp of smoke floated through it.'),
('a7f5812c88b884e46ef6a3932abf79cf1d4c66a5', 'c9eaee72f67fe41a86e81a08292bc7d3', 'Choose the word opposite in meaning.

Maria thinks the animals that live in __freedom__ have a sad look in their eyes.'),
('6160c052b6658baeeac16be1fd16ea41dc802f21', 'bbe78c2162c3e31888976aae68825789', 'Choose the word opposite in meaning.

Her behaviour was __consistent__ even in challenging situations.'),
('c5b3908c0751dfc237fe012453a31baa532c2147', '153b656ad27d542b16979749fbd3285c', 'Choose the word opposite in meaning.

The artist''s abstract painting was __enigmatic__ to the viewers.'),
('b10151c0a3a5e9c23cd56fb14f262dcd88f55115', 'cb0e112e55da1a8148d64f18af3da460', 'Choose the word opposite in meaning.

The teacher praised the student for his __diligent__ work and consistent effort.'),
('c580cf3f49144a95951274cf36b73ccbc4b4a688', 'bb956a70518c5d30ef8d9bcff96af355', 'Choose the word opposite in meaning.

Her __sarcastic__ comment earned a few chuckles from the audience, who understood the irony in her words.'),
('6c9d6036a1136379daad7eb8ba6ee36113bc875d', 'f1bc81f731ae2bcdce80ff3be068de2a', 'Choose the word opposite in meaning.

The woman in the crowd broke down in __hysterics__'),
('d6fcb8786252286053570dbe69d216982bd24664', 'f48ebe2091ef1c83e9139400ab582f95', 'Choose the word opposite in meaning.

A __frugal__ lifestyle doesn''t necessarily reflect someone''s personality.'),
('fa0fb8a52a16bc81c258d2930a168c0fdc17f31a', '94dd23bf64b79ad0ddf313f978fffff3', 'Choose the word opposite in meaning.

His __liberal__ policies were responsible for progress in the community.'),
('5e78f6f2527b54be6dac7523af2e7bc50937d2d1', '7d6ab2ea4a8a16b0803981e606cd46af', 'Choose the word opposite in meaning.

She felt relieved and __light__ after taking the headache medicine.'),
('d0034c11373d02b7a8e97e100e407fbe745515be', '9dc1f80f2663664db05692952173b37b', 'Choose the word opposite in meaning.

The furniture displayed a wonderful combination of __elegance__ and practicality.'),
('835b60bc3ea0a23f970c01b4fe516f4cde12db9e', 'e0e529386fe1584c307eabfccc9bf101', 'Choose the word opposite in meaning.

The Russia-Ukraine war has caused __chaos__.'),
('34a67001fbbd19c3b4330b1bf8721961176c4aa6', '7fcae7a3f9fb5d22888423471da27c8d', 'Choose the word opposite in meaning.

Last month tomatoes were quite __cheap__.'),
('d688a36a9d13f27a4fb833da5bac5c686da51f44', '1be0df11314441fb428616d36d26bf9b', 'Choose the word opposite in meaning.

They were __sure__ of their victory.'),
('39808ca07e1daeb4c91432d46c7be61c19bd72ad', '07353376368bdbe60056557abf71b538', 'Choose the word opposite in meaning.

The __negligent__ attitude of the cops was criticised.'),
('36617311f9f8aa6892ad944184819a0533c20067', 'c81305af2100a4754cd1610d6da9ce73', 'Select the most appropriate ANTONYM for the highlighted word. The __malice__ he developed for all caused a lot of damage.'),
('5c178e4efe68a3983b439e68fed901424c5e31f0', '5658d72a48c1113bd1a449493bc0147a', 'Choose the word opposite in meaning.

After losing his job and his home, he found himself __destitute__ and living on the streets.'),
('183e9f9d82a3aa1b6a4648490be21ef6c0297a01', '7014a582b6deafa729264af08b6b82e2', 'Choose the word opposite in meaning.

He is so __stingy__ that I have never seen him spending money on basic necessities.'),
('2a12e22aee6b80ebfa1d6ae0b7d77d37dc5d243b', '01c4b63cfcd835c651b964fb9b73b7be', 'Choose the word opposite in meaning.

The court __absolved__ the defendant of all charges due to lack of evidence.'),
('2666000241eef25a80830c8a271c272323c49a40', '7a8c84326ec9b13949a50f4ae59e187f', 'Select the most appropriate ANTONYM for the highlighted word. She has a __penchant__ for art and craft.'),
('f780810a52267faad4e1b231e6fa7360fdb062bc', '21b13fe8296a0870fd212067a1f3ed7f', 'Choose the word opposite in meaning.

All members of the association __adhere__ to a strict code of practice.'),
('14b4994af67d058ce10e95aa409b76f9d933e0fc', '61345d7a41a8d66bf88c671a276ca50b', 'Choose the word opposite in meaning.

His __amazing__ performance made him famous.'),
('f019e3083cdd3a45dc9d669f856653a9269f3fb6', 'b044c10923ac870eabaf39eeb4959b6b', 'Choose the word opposite in meaning.

Everyone liked the __lively__ music being played at the restaurant.'),
('8b7eddd7ab39c8b495cadb3e8f41b0c49e371c0e', '0871f8718c2f59462cfaba6381a4062b', 'Choose the word opposite in meaning.

Addiction of drugs proved __detrimental__ for his health.'),
('181d7569420836d2a1950c442e9211a176e0d555', '9e1b806a11287cfb26da03cb1d6710d6', 'Choose the word opposite in meaning.

Wealthier countries are obligated to __fulfil__ a commitment made in the Paris Agreement to provide $100 billion a year in international climate finance.'),
('f20c1b9e95ab7d0e0c58c4b343132da03945e1e6', 'd9635bc19a90ec16cf00e93ffe56e917', 'Choose the word opposite in meaning.

He was a __liberal__ who believed that men were inherently superior to women in every aspect of life.'),
('9212ee6940a7e29e585d15055579300f47e860ea', '41fb73aad05026936964fa4984f81b93', 'Choose the word opposite in meaning.

The singer''s performance __captivated__ the audience and left them mesmerised.'),
('d709a86fc5f6cc20ed80856bb3cef2d97fea3f35', '79f27381d7d3627a01b44686ebcacb16', 'Choose the word opposite in meaning.

Her __judicious__ act made him popular overnight.'),
('af3ec9dad9eb7c05f84e3790370b58d9ee485275', 'b83615a58c642278184af01a362882a3', 'Choose the word opposite in meaning.

The idea of investing all of his life savings in a risky startup seemed like an act of __lunacy__ to his financial advisor.'),
('4761afc3c633c98d6e82bb96b2d0be71c87a6fe0', '7d47e616d080657840ca8a70d2b05074', 'Choose the word opposite in meaning.

It was difficult for her to __salvage__ her reputation after the scam.'),
('ea6b8caf74a1f80285fdd0af1345b65f13780d8c', '1d98b2a72e8f10366e5d4e5c1cd27d91', 'Choose the word opposite in meaning.

There was an __interminable__ struggle from his part in his fight against cancer.'),
('3dc096dcb1351e67fb084893bf92c1e62557839e', 'e0021d636834b2e7070405058a23d7c7', 'Select the appropriate ANTONYM of the underlined word to fill in the blank. We should try to __pacify__ the situation and not ________ it further.'),
('d13b8ff20a11224978fba5f354e68d009942d929', '30f5f3631c7c5e46187c7c05be21f348', 'Choose the word opposite in meaning.

We sell magazines, groceries and __sundry__ articles.'),
('9316d05e74f9ba0f156268966e68a442ded5007c', 'b8cd6ce84afc9272c953c89afe4f29db', 'Choose the word opposite in meaning.

This novelist is known for his __verbosity__.'),
('a842587b50211a6aa00865950320fe1d72939340', '5d2f3030eab77b5e5d57bf8b228a2f43', 'Choose the word opposite in meaning.

Everyone feels that he is __pompous__, but I know the underlying truth that he is a man of great understanding and love.'),
('ad9584f61398196f7a7fa7845e9b55f9efc2d04e', '8d36f7f154868f74583ddf35cbc56042', 'Choose the word opposite in meaning.

Henry is so __servile__ that other people take advantage of him.'),
('0ff0976e15a6d6f25617e6e8c48e2d1cea265771', 'e8e03e8eeca97223de4a55b3db4c3db0', 'Choose the word opposite in meaning.

He was __compelled__ by everyone to join the group.'),
('db3a0185b67dbeb6f99dfc0d1fdcaa9cd38711eb', '34f2b16fe0e6e993aff184069f4b5438', 'Choose the word opposite in meaning.

Do you know the old __adage__ ''the show must go on''?'),
('be436d53e2511bd4c9e6bccd8e0132ee5c5461ab', '56ee7be8f2b634bcb2aab8807b878ef7', 'Choose the word opposite in meaning.

Israel has been a __staunch__ ally of the United States.'),
('50ade1bfc81b0664f01a0a266473c171d607847b', '80de69b98443bdeb0e61dee2695d8086', 'Choose the word opposite in meaning.

He regards himself as a __patriot__.'),
('4f3fcce57f4af0ab7b59aeaf6cd0d7568de4c521', '0c5088296c14fddff12bbe62bab26ff9', 'Choose the word opposite in meaning.

Developed countries are at a __disadvantage__ to have access to modern science and technologies.'),
('ab8aef5c138eb5935d253bc4c82280c2b472c9cf', 'e3eb0a8347a25c0cce484a84eac50582', 'Choose the word opposite in meaning.

Ranen feels that the notion of democracy is a __farce__.'),
('c62b885c1356513da2080871e2a0c8de606498c7', '416a1e23326dfdb3d5ca20b36e0e11b2', 'Choose the word opposite in meaning.

His house was __filthy__ with papers and eatables strewn everywhere.'),
('4806339b161db8a80e9cd0b8adee65d7834c85d2', 'f966e2fc76aad7a0ef486effefd25f43', 'Choose the word opposite in meaning.

__Seldom__ had he been so joyous in other''s happiness.'),
('c5a80e20fcc8b1cf7a47dfa928b6efcb30aa7221', '0c4209b26d30a9249d534d757393f6e7', 'Choose the word opposite in meaning.

He brought __disgrace__ to his family by being involved in illegal activities.'),
('21fbfdf32a3c01f2edf4f5af3a47c6826ce6ea52', '1a97579c5639a568e12ad8010f4238fb', 'Choose the word opposite in meaning.

The truck was carrying a __heavy__ load.'),
('2da2b57e71f7532f521821df031cbb82ff40f98c', '6d18fa982d0496a6acae7bd9ac2e2be6', 'Choose the word opposite in meaning.

Managers who __delegate__ reduce their work load.'),
('9cfc54e2ca46fbb3842918442beda91c5193a290', '1438e27ed48e91b87ae822a58b6fd727', 'Choose the word opposite in meaning.

Theirs is a __clandestine__ affair.'),
('9f322f3dc08a365bf113721755aa41f1f46c0530', 'f16e8de080874b8310dfe90a315a444c', 'Choose the word opposite in meaning.

The panel picked the candidates __randomly__ for the interview.'),
('384d8515df182a3d314b53ca2240652e97012aa1', '9f3f13268f3c72077190cfa75507a7e8', 'Choose the word opposite in meaning.

__Trivial__ issues have always interested our boss.'),
('4fe7296112444fd2d311d4f1abd7daf235e948ef', '2d3f7722071817143f5478b4ae3d19c1', 'Choose the word opposite in meaning.

He was quite __violent__ in his behaviour.'),
('858e7e06a7b401438dbf3c1536764233e2ca6218', '10c993a3a5f344131b74c3651d8f4d90', 'Choose the word opposite in meaning.

It was __evident__ from his gestures that he was feeling guilty.'),
('fc0a31d542afdebc8f40784fed3f100518291c4f', 'a37dcc1fffec348474b8796199339106', 'Choose the word opposite in meaning.

He was __acquitted__ of all the charges in the court today.'),
('1f8eef5e7652cd3cfce53070697deb88e68fd766', 'cd2a9284c8df49562c24a2ec2e1c3800', 'Choose the word opposite in meaning.

Her __modest__ behaviour was appreciated by everyone in the assembly.'),
('5af4db79fe34ddd8736b03e27afa1981afd53ce3', 'c8a136cb444545caee81974e618f71ad', 'Choose the word opposite in meaning.

Her room looks very __messy__'),
('cbcdf021cea5e6dd7c4798c3cb9cbaeab162c94f', '5618f0bea0e28a311b26ee6e09538355', 'Choose the word opposite in meaning.

This is such a __rowdy__ classroom.'),
('1fa1ecd578b577096117c5911373f78e8acae80b', '2d22133dca2dfbf34caa188dc94fe198', 'Choose the word opposite in meaning.

One should not __yell__ at children.'),
('f417a03e3599e7b6d30ac702b2411464052fb824', 'c7fa53af81188182a5b220434dc46553', 'Choose the word opposite in meaning.

My energy __waned__ to see my college team performing poorly in the match.'),
('67e28bc37fde38bcc72d87aea8fe8e5c83379ff7', '6e54d0aaa46afe0ded5935674814164d', 'Choose the word opposite in meaning.

She is a __veteran__ journalist known for her powerful writing style.'),
('deebc6305c82875a89eae795ee11c029a94ae894', '80343f481005fd1c18517d0d48cbdf60', 'Choose the word opposite in meaning.

The lizard''s light brown skin acts as __camouflage__ in the desert sand.'),
('67a60f728948926b84782dd94184f9e12b8fbf59', '67bf56667b6a6dda5c042d28c3e98a6c', 'Choose the word opposite in meaning.

He was riding his bike on a __bumpy__ surface.'),
('c3180cdc064b82cbb8d91110f55f8e8ef59e5dbf', 'e02db91e455505ea1bf0283ac221b123', 'Select the most appropriate ANTONYM of the underlined word to fill in the blank.
While most friends __persuaded__ him to choose the career, there were a few who_____ him from doing so.'),
('6aafa19c19c0265bee3338dc7aa40fdbe6b4cfb4', 'ea1788d4275e58b41be7c62c095a6faa', 'Choose the word opposite in meaning.

One may __accomplish__ many things by a little effort.'),
('4ba08331baa61dff5499d7d8ef0fadd3991a0735', '4428bf38cba9f8d48bc0cfb2d2cef244', 'Choose the word opposite in meaning.

She __chided__ her son for being impatient with the customers.'),
('5715864dae049367a839569821a0e8bf4d6cdfe1', 'd88aa7fa9644ab62f7a0934accc23375', 'Choose the word opposite in meaning.

I __confronted__ the journalist with the evidence.'),
('dad0a62074ab4ad28c40dbb747a5c1af326630ca', '8032e6c76e4d22b019576badcd996120', 'Choose the word opposite in meaning.

The village fair was cancelled due to __incessant__ rains.'),
('d119f7fe36b68aa79bc57e9adf4b56ad51a426be', 'a2439a93bb5a3c74d08729379a178a52', 'Choose the word opposite in meaning.

The old man was not only __infirm__ but also blind and was unable to move around by himself.'),
('b9f40881b4fff77abcf4415e625514dadf727e84', '7c78b695115d6549c7094f58743052e2', 'Choose the word opposite in meaning.

There is a/an __abundance__ of fertile soil and magnificent grazing land.'),
('ae3b99cb343cd59a62757d45d058bec614921407', '97b4287f418057ed7d5dbc9c81aee3c0', 'Choose the word opposite in meaning.

We should have __warned__ you that they were coming.'),
('61d7a60bfc8b53011a132d04eed8caac1493c58d', '07a4d05b49bc894c4ac633b069417ce0', 'Choose the word opposite in meaning.

A war has been __unleashed__ on financial untouchability.'),
('7898ac1858f1291ba0195d6a5cb37f5daa9ddd41', 'cc95669741bd755a92a4b72ef2e66938', 'Choose the word opposite in meaning.

Social justice has been one of the __cherished__ goals of the makers of our Constitution.'),
('f73470c8cebf757aeb8a2ce528ee8ffa779e401d', '475b173aecd7f3b24deebd551264115e', 'Choose the word opposite in meaning.

It was a very generous and __jolly__ voice.'),
('afee8e092f4abaa749dd7ce5221332c4f69a1dca', 'b9f7cd25f4dcf3394e5c0fe23e3103b8', 'Choose the word opposite in meaning.

The new government''s domestic policies could easily __undermine__ the main foreign policy.'),
('013458e20fde3d7b60bbcda96045667b78113c12', '42e3e0e2adeadd7e3b48d5f7bc8e56fb', 'Choose the word opposite in meaning.

Many children still do not have access to quality education that will __harness__ their inherent abilities and talent.'),
('d088aab3b6f5d6e3e3ef1960da7c520f98d71ac0', '893cad3f5e9b73cc984c2c403b11109d', 'Choose the word opposite in meaning.

Our children need __vital__ lessons in wealth management.'),
('e966af88cf567ddaaf801001133e46cb8bf351f7', 'c80affad58ae82a7505b823c4076dcc0', 'Choose the word opposite in meaning.

The __colossal__ building stood amidst the ruins bearing signs of Victorian architecture.'),
('b6135dff66218326d1afd46eec54bf67d0525d96', '4ff502bb847c8dff043844cb7d200783', 'Choose the word opposite in meaning.

The manager decided to resign from his post as the bank was declared to be __Insolvent__.'),
('f16b354ba63c27680e4c92dfd3501f070eb02dc3', '58b58845a75aeaefcd2fe661c68f5a1e', 'Choose the word opposite in meaning.

The audience __sneered__ at the monologue uttered by the veteran actor.'),
('ad49b4aa7f8416f1d37a909fbabc2555adb39802', 'b86a5c2cbd57f41d19a7c1054822a14d', 'Choose the word opposite in meaning.

The recent disaster of __unprecedented__ floods in June 2013 in the state of Uttarakhand devastated many towns and villages on the banks of the rivers Bhagirathi, Pindar, Mandakini, Alaknanda and Sarju.'),
('9fdb96879e554a136b69d8957b4de5ae24f4af24', '59eba9a104fdc49966e6fd30140d83bc', 'Choose the word opposite in meaning.

Beowulf was praised for his __valour__ displayed in the battlefield.'),
('9eff4c3af2c93d683027c096ea2a70acc503349c', 'a39621d7b2d5344fa11461af6e5d6dcc', 'Choose the word opposite in meaning.

The Government __ruthlessly__ decided to force its citizens to pay taxes even during famine.'),
('1dd3da1bd776c04680cc446542168d03bce4eaec', '0a642073260110c3dad21153aaa85899', 'Choose the word opposite in meaning.

He __consolidated__ his position as the leader of the political party.'),
('3a01d64c3d6c9a7a1518e614f23110e623133804', 'b6eb4f633e801662e78f694789b49fbc', 'Select the most appropriate ANTONYM of the highlighted word in the following sentence.
The managing director produced __cogent__ reasons for the change in HR policies.'),
('5db9a4c44087598af908b8d5bc5b27b38cdb69d0', 'b3e10009d4f406c38ce21e884e9cdc23', 'Choose the word opposite in meaning.

The dacoits __ravaged__ the bungalow in the absence of its owner.'),
('7840baae6b89563319496cd3490d25bdcd36c4cb', '98c42f6576fe0ebe2c83aa87e3e9e1fb', 'Choose the word opposite in meaning.

Social economics is a meta-discipline in which economics is __entrenched__ in social, political and cultural behaviours.'),
('db1e6a68f85024e36a4dcdc978c2b7e11ca1e384', 'a18ae275b31aa84a795dd004952fc339', 'Choose the word opposite in meaning.

The singer complained to the police that she was __purportedly__ attacked back stage immediately after the concert.'),
('375bffad8abee71ce7f2ce2c0f60ff2ef4ed2886', '8d44a81f6b607685403413ad6fe624f0', 'Choose the word opposite in meaning.

Jason was sent to school in England, where he __excelled__ academically and developed an interest in theatre and writing.'),
('7e7b88d2265bb23006ff1ef011e1d523445a128e', 'aeaf17bf931f613ceaf6f6007d386a85', 'Choose the word opposite in meaning.

He leaves behind an __indelible__ contribution to the financial world.'),
('5e1aa279706a3473d1bf3e3da9b91dea975ad4c7', 'b04fc5346703d660268deaaede9af87a', 'Choose the word opposite in meaning.

The favouritism of the boss led to many __DISGRUNTLED__ employees.'),
('9e90d62f6880f68dc80401f9b857c0439ce880a8', '65dd3790ed5d38f4b3c498921f541e2c', 'Choose the word opposite in meaning.

Sting operations use __subterfuge__ to obtain material for stories.'),
('186bf43e9dcd529db53a33b2ec8594a914101e6a', 'c22ecf24aeaf70d5d67f9bff861545bd', 'Choose the word opposite in meaning.

The subordinates will __vituperate__ us when they are irritated.'),
('60144064819910948533b1a305e157a1bb9df639', '317cf00dfa94a02bd7d9dd11b55e4e0c', 'Choose the word opposite in meaning.

The __penitent__ husband spends days at his wife''s grave.'),
('616d7683089c7a0416f752743c7aa5c1c3d104be', 'fe3f7a250a5a8f2c6e3eeb6c1734d934', 'Choose the word opposite in meaning.

Affluent people tend to look upon illiteracy with comfortable __DETACHMENT__.'),
('bd2f9f4bd5d86a35251b75455314201a25a0a3ab', '00f091ead5b5129878944b95336c7086', 'Choose the word opposite in meaning.

Despite the criticism, the government did not __rescind__ the policy.'),
('7cdcff1d5af75ebea1886baa3cd0ddb51a42cd0f', '4d713c4a92be630fe98e500cd8f70424', 'Choose the word opposite in meaning.

The orator gave his best __winsome__ smile.'),
('0e99e3e3780767cbd3e581fa599c51db06e53a53', 'd09d3994ed2fc9e18fea7133dc46213f', 'Choose the word opposite in meaning.

It is irrelevance, at least to me, whether the grant was __improvident__ or not.'),
('2eb8560aa0e4a02454f67481d0d9daa65fb1f006', '9d001b939e4fd3303e8a836a08178597', 'Choose the word opposite in meaning.

The more __enlightened__ employers offer better terms.'),
('e1df4cc79aa89b23daee2eaca4843640f092e9a2', '044bdd91f7332f18c9141557ee94d8c5', 'Choose the word opposite in meaning.

The kids have been __pestering__ me to buy them new toys.'),
('9c1d9faf14a6618c55e008bda8bdf72e29cf48fd', '6f0b17b14ffe2bcc6cf0058978e6aa75', 'Choose the word opposite in meaning.

I felt terribly __jaded__ after working all weekend.'),
('8ccad0b78defeb69e139c6fef361ce7683b1e492', 'c8f6475256545fbf754bd77ee70de3b1', 'Choose the word opposite in meaning.

Eventually the patient __succumbed__ to her illness.'),
('9082ffc2a68fa4f61f1c537f1b1f2730953171f2', 'a7e416775073339cc3f92f572fd7f7af', 'Choose the word opposite in meaning.

They __bestow__ upon him whatever he wishes'),
('6332af2b401765e1ab17ec4667a6e4e3130d76f1', 'a0a2a7526dd20db351cddaefc41e18b3', 'Choose the word opposite in meaning.

It was an __impetuous__ decision to buy a car when he didn’t have a job.'),
('c11d8c23db1cebaaaacc5a9c883d69c4bb94b684', '36d27ddb3bfa4f8d60feb5745cfe431a', 'Choose the word opposite in meaning.

Hari’s __intimate__ nature has earned him many friends.'),
('e6f2b0f18dde36a57a9aa4d85ab1edca0377e673', '706819242f295fd5369115425a0bb2e6', 'Choose the word opposite in meaning.

The uneducated man was __flummoxed__ by the legal document.'),
('67723ff23829608e580ff67152e57707fa1da322', 'b66b1141bb0f64ed0f652cf75ad57b57', 'Choose the word opposite in meaning.

Let’s __ascertain__ whether his claims have any truth.'),
('bed6499d06abc55315c0a3f34ac32f95ee1f7486', '169e2bd9d5b77b7f5a8a9575d4e34416', 'Choose the word opposite in meaning.

I broke away from their __solicitous__ grip.'),
('8ef8de34de2dcc8e4f6ba4e7011691e8828630fb', '6a10df1ab3c11aa242a44641e8bfacdf', 'Choose the word opposite in meaning.

The players seem to be suffering from __exertion__.'),
('0f8129dacb1010da649cd439f10d9866a42d8b23', 'cb87c6afcb7c05eb85b34094b723f377', 'Choose the word opposite in meaning.

The cricketer is in __sublime__ form.'),
('8609d585c97cb90a1784e8c1d2de8b069d6e0162', 'a7f5951aeb8da5e66e1cca2ff7024e96', 'Choose the word opposite in meaning.

You have made only __perfunctory__ attempts to understand me!'),
('4e08b41f2102dfb9d469d1a7c04440635d0b6970', '63ec5de9e1492782471aef1af019e4de', 'Replace the underlined word in the given sentence with its correctly spelt version. I have been __morning__ the death of my pet dog.'),
('66c9b8285225c389158fcf0991419779f28f7542', 'd21f6e9b1d72ae9d5b203cd0b4986cfa', 'Select the option that correctly rectifies the underlined spelling error. The rainbow only appears after a __hurican__.'),
('f41b35beab365687b1c74910674e5e6c28085417', 'e65a5228a7d286ab529aafb315d7a336', 'Rectify the following sentence by selecting the correct spelling of the underlined word from the options. Life is a collection of __ephmeral__ moments.'),
('5e0e4e61e2d0472881e1c07669f480695b4d6a40', '0e8b71fec2ae91d25b8e0ecd1eb69dcd', 'In the following sentence, four words have been underlined, out of which one word is MISSPELT. Select the option with the MISSPELT word. In spite of the __dilemma__ that __preveiled__ during the discussion sessions, the __committee__ remained committed to finding an __amicable__ solution to the issue.'),
('03c90fbb8b45f4213778ee8d57dda08168a25a17', '60dfb699973f710ef66555eb3e0f0675', 'Select the correct spelling of the underlined word in the sentence:
Can you please come back to reality from the __fectitious__ world you live in?'),
('4bbc197eb4157bcf037502b00aa634aa586fa039', 'd695fdfafff45f022ca70704563b2da2', 'Select the most appropriate spelling of the underlined word in the given sentence. Nobody could move on after such a __scandlous__ allegation is made on them.'),
('329b7f1058209c07f0555fe6760e5dda53495c1f', '5cc4d7969b6a8813266cde812c6f58ba', 'Select the correct spelling of the underlined word in the following sentence. I am __contant__ with my day’s work.'),
('58ee55dd005418b58a43345dcab7113710126abd', 'aec0c6a6331b9fc1a99c6e69ed25f6d2', 'Select the correct spelling of the underlined word. He is one of the most __underated__ players in the team.'),
('39dd48232e0174a06ae5d6c68537d3bbfd1c4a40', '8e1af7b77f639f623e56d31871264c4c', 'Identify the correct spelling of the underlined word. The police issued a __varant__ to the criminals.'),
('947ba980624e599b96a7f35deac340ffbd3df72c', 'de55ffd7ef5daf75aac39b7cf261c180', 'Select the correct spelling of the underlined word in the following sentence. I am in a hurry so I will see you __tomorow__.'),
('f614b5f6080f19827b7d5f1264a44dddd71b2b0e', 'b598fd7788b838f7d7728c024fb0ad6e', 'Select the option with the correct spelling to replace the underlined word in the given sentence. A natural __clamity__ causing huge destruction and loss of life and property.'),
('50009b87d1fd603a56b4099fd08dae5be1775461', '9fcf1b64dce7fc11d0fdc34494c46578', 'Select the correct spelling of the underlined word in the given sentence. She decided to file a complaint with HR after being __harrasad__ by her supervisor for several weeks.'),
('da962cfdabab0fcc1ac5538c518cf584d3e2eafa', 'f2449ac6a3ad3e926fa69e5c076569d8', 'Select the most appropriate spelling of the underlined word in the given sentence. He lost all __senisation__ in his legs through a cramp.'),
('5c4eaa9acdce797e0bc6d7a5431c0451d48b84e1', '7d45973bbffe07aeef898047dae25151', 'In the following sentence, four words are underlined, out of which one word is MISSPELT. Select the MISSPELT word. The __shedule__ __followed__ by my sister __ultimately__ leads to stress and other __adverse__ effects.'),
('ff2fbd2ac51c7324b9cede40f1261344f0108623', 'a69bbd1331d8ea9de87d626885242275', 'Underlined word in the sentence is not spelt correctly. Identify the correct spelling from the options given below. A __congragation__ of monks reached Shimla for the convention.'),
('2bdf14c88bcc2371867acd38dc70e586f9e0512d', 'dbdd9155881c025622fe0fb2dc992437', 'Underlined word in the sentence is not spelt correctly. Identify the correct spelling from the options given below. Raman had been living a __reklusive__ life since he had lost his job.'),
('824c8ef224fc0e68f94b9795a6731193a53330f2', 'fc678921bb82b4ec7ae84782a7e5dcbc', 'Underlined word in the sentence is not spelt correctly. Identify the correct spelling from the options given below. The boys seem irresponsibly __insaucient__ about bullying the juniors.'),
('97107e6f7592230654403d43ce1367a00dedcf24', '4837567f8db2f03dd4ae945abb6555ee', 'Rectify the sentence by selecting the correct spelling of the underlined word from the options. The baby smiled and laughed at the __pickaboo__ game.'),
('4a0bd3acc550e11fb3e23d2f553a6f38c4e0f85d', '90808fa3563e47bf38b918e54071e0af', 'In the following sentence, four words are underlined, out of which one word is MISSPELT. Select the MISSPELT word. Everyone admired her because of her __charesma__, but she was a __narcissist__ full of __self-admiration__ and __treachery__.'),
('22072c2b37e31c25d5b86f29399eb9dc32944b16', '9c0504e6c1b8b046c560ff6a8681befa', 'Select the correct spelling of the
underlined word in the given sentence.
He made a __sureptitiuos__ phone call while
his boss was out of the room.'),
('36c3ce60d7134db506e322c86eb83cd4502dd4ec', '74cdc3a1e2d776143bb81171040497af', 'The given sentence has an error
which has been underlined. The
underlined word is given as options with
some changes. Select the option that
rectifies the error.
She __vaccillates__ a lot while making any
dezzcision.'),
('2796f882de706b42926f5c603250963572d2f597', 'bf0287850dbf2d2fbf1f0f70e328f0ca', 'Choose the correct spelling of the
underlined word in the given sentence.
He has won the medal for the __twelth__
time.'),
('224da51315471341a9f0765d68c0e2b11d141402', '36c7895bb2d2576d054d277ea3d1444f', 'Select the INCORRECTLY spelt word from the underlined words in the following sentence. But he waited with the __inconceivable__ patience and __persistancy__ of the race; besides, he was certain, the cat was a creature of absolute __convictions__ and his faith in his __deductions__ never wavered.'),
('f2fb430c9960e1df43d6a9a59d9754017a855646', 'f940ec5cf6647bf387b4bd7508bfc638', 'Identify the option that rectifies the underlined spelling error in the given sentence. __Mountainering__ is now looked upon as the king of sports.'),
('363d57a39b43eb3e9ab492da131906627a2fcb9c', '74b95e0c1fb7f3e377a1ce1d7f019a99', 'Select the option that rectifies the spelling of the underlined word in the given sentence. The __sergent__ brought in a lot of changes as soon as he was given charge.'),
('7744307915cbb4c0a11e66a81a699fd7762a5a50', '0e1cadbac28b7097d29d7c78ac4e1a5a', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a misspelt word. A __piano__ teacher described an __interesting__ __encountar__ she had with a young lady who came to __inquire__ about music lessons.'),
('26827bb465fe3602089b4e3f8e518c4322d79ec4', '98bde485b1508beb85fefbd2ed8bf51a', 'Four words of the following sentence have been underlined and given as options. Select the option that contains a spelling error. Ozone is a __reactiev__ gas that is not only important in protecting us from harmful ultraviolet __radiation__ but is also a greenhouse gas and, at high smog-level __concentrations__, harmful to human health and __vegetation__.'),
('e68419737d1072318c83c8d8f3aea4405e4d9914', '2efc7a53c08575453e1120e6818057d1', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a misspelt word. The single most important factor that __distinguishes__ those of us who __succed__ in any __venture__ and those of us who don''t is this ''instant coffee'' __attitude__.'),
('79e4879ff0e093e878e2714d0b1240f812e04bb6', '36b943be65e1f50c6ed538e5ecea0bd0', 'Select the correct spelling of the underlined word in the following sentence. Today’s lecture had a __profond__ impact on my friend.'),
('3bee2366a177eb68a0296499da04398147508f89', '8fdf18addf22a58c0018364804dc5092', 'Four words of the following sentence have been underlined and given as options. Select the option that contains a spelling error. All life depends on a healthy planet, but the __interwoven__ systems of atmosphere, oceans, __watercourses__, land, ice cover and __biosphere__, which form the natural environment, are __threatned__ by human activities.'),
('b2fbebcec6f4dc1af55b54fda0bbde8c854fa66d', 'ce72f807a01e722cdec181ba4aa9b7b3', 'Select the option that rectifies the spelling of the underlined word in the given sentence. They complained that their manager was __incompietent__ and knew nothing about the project.'),
('c05290eca028a72a64b180c761a67b498a582a82', 'fa24c49450c3361260098e3bba817b32', 'Select the option that rectifies the spelling of the underlined word in the given sentence. The company sent out a __questionaire__ to its employees to gather feedback on their work environment.'),
('8eea8078e6c59ac78a3115ba4427d40a04519b7f', '2b3d84e5157448faeea2333ede38b59d', 'Select the correct spelling of the underlined word in the following sentence. He __dispised__ the taste of black coffee.'),
('1b59e77fa6a319bfb5498595dbbd061dd3746b0a', '05e7185246a316170838fe6019df7c42', 'Four words of the following sentence have been underlined and given as options. Select the option that contains a spelling error. Ongoing climate change, caused by the __acumulation__ of greenhouse gases in the __atmosphere__, is happening on a timescale of __decades__ to centuries and is driving __environmental__ changes worldwide.'),
('d078b7d67938b0bd79c117c953e004a9cf076af2', '8536d3781335eba62d5235406e162b7e', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a misspelt word. __Obesity__ is __rapidly__ becoming the __leading__ cause of __prevantable__ deaths in the United States.'),
('9b0d2313db8543548e5c776e81ce36845834b0a6', 'd878da3a80f0585df64b4d992ae2b41b', 'Select the option that rectifies the spelling of the underlined word in the given sentence. The politician __guaranted__ that he would create jobs if elected.'),
('434d81f5888b381e310bb409e25b996a1c61cae0', '3ff2c2e0ab3c5f576bc30b68d0d1658c', 'Four words of the following sentence have been underlined and given as options. Select the option that contains a spelling error. Human activities that __release__ longlived greenhouse gases into the atmosphere also __leed__ to the enhancement of __concentrations__ of shorterlived ozone and __particulate__ matter in the atmosphere.'),
('e7b3b0b0d97adeba67676a515ce7d1bb765f6fc7', 'ca773f342ac3fa1f4a7d15321b61b62f', 'Select the option that rectifies the spelling of the underlined word in the given sentence. The tour company has included all the activities that you have requested in your __itenarary__.'),
('ee8f5f977f9549346710aeb708173a6851d227b6', '128a668b5b2170acbcd5c50b6775af95', 'Select the option that rectifies the spelling of the underlined word in the given sentence. One of her colleagues had agreed to act as the __arbitratore__ in finalising the contract.'),
('82cf305887346356aa1fdb6765a5407acbd332c3', 'd0939d2e6911ed97ac124ddbe0c0c8cb', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a misspelt word. For every __endeavour__-whether in the area of __career__, __academics__, music, sports or even in spirituality, it is a long __ardous__ journey.'),
('6a5b7e83595eae999f87f5c5ce19e6b8b72c7b41', 'd8faf77fd994ec4b0e335c252c36b771', 'Select the option with the correct spellings to replace the underlined words in the given sentence. The __enchanteng__ __scenary__ of the beautiful lake was mesmerising.'),
('72848ffc9a713307471638edec3703b78283858b', '16927a95ef4dd581b22af7f5623857c7', 'Identify the correct spelling of the underlined word. Medical __termnalogy__ is difficult to understand.'),
('a52af1259e8119976b4d6729a02c92e4113ffa57', 'f25a3d989b7eb1045621c1c279d960ec', 'Identify the correct spelling of the underlined word. It is considered a great __phenamina__ in the field of economics.'),
('063bc360a0bba69d59068d61854fa92839cada31', '57453e133ceed5521d09ca2464b0ed0b', 'Select the option with the correct spellings to replace the underlined words in the given sentence. There was an __anouncement__ by the director of the company that __grabed__ the attention of all the employees.'),
('c8a12677bb22f1749ddf7b220b82cce8a89732a9', '1f15fd63946b560edc33280906c23083', 'Select the option with the correct spelling that can replace the underlined word in the given sentence. The old building was __damolished__ to make way for a new building.'),
('e1bc94bb50954b5757fbd62bfc77d634548c8935', '27ea4f79685d0db94cb58426e1cf4b2e', 'Identity the correct spelling of the underlined word. Alcohol causes __intocsication__.'),
('d19d15d1b09a2dec2e7a4c1b71ceb4f7f2430be1', 'b1e6e1f6eb7895f9055c0afdf0243861', 'Select the option with the correct spellings to replace the underlined words in the given sentence. His __charesmatic__ attitude is __admirble__.'),
('358c72c9c39b862f5c348d9762d0c23bffb83cd2', 'ecdadf4227a35b16bef1a078512e8e5f', 'Select the option with the correct spellings to replace the underlined words in the given sentence. He __exhibitad__ his __senseles__ behaviour at that conference.'),
('e506fcfc94134ddeed36e8d401b534a78516d163', '1ad221464ab30234fde5e8b6e53f34ec', 'Select the correct spelling of the underline word. They denied having any __associasion__ with the terrorists.'),
('0ccfa33b4242334a7696d9ccbfcc94e11a55bc80', '42ce9ba7753501c53c27b4a2ada4e522', 'Identify the option that rectifies the underlined spelling error in the given sentence. The boys of our class have reported that considerable progress in the __implimentation__ of their policies has been made.'),
('4ecee5a520413da4eef02947771fe9e3535184fa', '374ee018138effb5abf28e4aae4c219a', 'In the following sentence, four words are underlined, out of which one word is incorrectly spelt. Identify the INCORRECTLY spelt word. Seema was a __timid__ girl. She did not talk to people who were not __familiar__ to her. She was an __introvert__ since __adolosense__.'),
('3c4770952c91749b2292880565f9784bcffc2592', '0b201360476ce45a99fc682065cf8f41', 'Select the correctly spelt option that can substitute the underlined word in the given sentence. __Patrrol__ is very costly these days.'),
('d6e73af33ad4e787d238b1a631cb10d6c71f36cc', '3fffd945509ccfdde0540e6271fd5924', 'Select the correctly spelt option that can substitute the underlined word in the given sentence. The goods were taken on a public __career__.'),
('a058f22e396268c78140dc3b4eca16c0600fe8e3', '9b702b5f5bc6d6005b05e31de44c2f7a', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a spelling error. Most hobbies are to some extent __constructive__, but that they may be useful is of secondary __significance__, and that they may be __lucreative__ is a minor __consideration__,'),
('6b176a68d226a99860116d033175b14e0ac88db7', '5dedb6739ee6c2db63dc5c0fec02f992', 'Select the correctly spelt option that can substitute the underlined word in the given sentence. Her __duel__ attitude misguides everyone.'),
('d0b2c55c623cd8cabcac9c54711d928cf91deada', '9ab9f595ea95cc395c5bfcaac552e005', 'Parts of the following sentence have been underlined and given as options. Select the option that contains a spelling error. If more is __desired__ than the __instantanious__ impact on the mind, the __advertising__.value of the poster falls sharply, within limits of outdoor publicity, however it is at present __unchallenged__,'),
('60efe3ef5a073a5165dd6dde381de5f846448ab4', '9b281124e3b4b0f817b3d0a7e2dae0c2', 'Some words in the following sentence have been underlined and given as options. Select the option that contains a spelling error. He is an __audacious__ __entrepreneur__ who started his own __business__ with the __bear__ minimum.'),
('2ba2f709b6b9fc52d41b4404e076c9b06d94ddbb', 'b203f5c60de03304e43a3ebea256c06a', 'Rectify the sentence by selecting the correct spelling of the underlined word.
David was put off by the __glamming__ eyes in the dark.'),
('bd0921ef80bd0cc5f3dfc7b07941e57176ac1991', 'c079e57a3662b5ed33f3eadc26256c31', 'In the given sentence the underlined word may have been incorrectly spelt. Identify the option that rectifies the spelling. If there is no error in spelling, select ''No error''.
Siraz-ud-Daula __beseiged__ Calcutta to take punitive actions against the East India Company.'),
('421aa900c24a9e96142233dde77bc0a7174b0a70', 'd2baa6ebd0ff5739044edc8802272cb4', 'In the given sentence the underlined word may have been incorrectly spelt. Identify the option that rectifies the spelling. If there is no error in spelling, select ''No error''.
The __adoloscent__ period of life, one of the most difficult stages of development, is known as the period of stress and storm.'),
('73676fdbbf51c47bd07e84cb373da2b0de54beb6', '5916a7d9ddbf6b175afd861c64fadc1d', 'From among the words given in
bold, select the INCORRECTLY spelt word
in the following sentence.
Small drops __trickled__ down the red and
yellow __tassels__ of __cannopies__ and
__dampened__ the heads of little boys.'),
('0490dc0006ea59405ac3d154105a167c9f5d6ec6', '36e16991bb79a94e0a3a78ea84135b76', 'From among the words given in
bold, select the INCORRECTLY spelt word
in the following sentence.
The popular __ridikule__ of Puritanism in
__burlesque__ and __doggerel__ is best
__exemplified__ in Butler’s Hudibras.'),
('b10faaa661ed13d6ab100e0fe92ce6f42781d042', '23af620012a6ebdebf4dbf173b1c91c7', 'From among the words given in
bold, select the INCORRECTLY spelt word
in the following sentence.
Almost all the governors of Bengal
strongly __resented__ the special __privileges__
enjoyed by English company as it meant
a huge loss to the __provinciel__ __exchequer__.'),
('444e6851774f99484b15424f66e272a53c3b8824', '20c16d4b95d4f1c1310ce77ac9ce0b69', 'From among the words given in
bold, select the INCORRECTLY spelt word
in the following sentence.
And more than the muggings, the waiting
to be mugged, fearing the dark that
transformed __shoddy__ __innocous__ side
streets into giant fangs __crouching__,
springing to __demolish__ this one last
reminder.'),
('1a823c729e723187f72600bfe5f4f19ac7d30d18', '20dcfe418efbf6715427dc2f7b14dee4', 'From among the words given in
bold, select the INCORRECTLY spelt word
in the following sentence.
Now I will not shoot a __sloth__ bear
__wantanly__ but __unfortunately__ for the poor
__beast__.'),
('31bb552fa0eb6cd9325e0eec382e4cf44222b05b', '43faee2491d13c27965706e44841a52c', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. Tibet was ruled by a __theocracy__ of __Buddhist__ monks under __nominal__ __suzeranity__ of China.'),
('f3f1a3f29b9b6bb033abb02b8ccbae061131ac81', '605c7effec5376cd3966bf4a1936fe5c', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. The action was unfortunately constructed not as the __necessity__ of __conscience__ but as deliberate __imprudance__, and the barrister was unofficially __reprimanded__.'),
('7835f70ff09ae4a96877e3d74c16d6abd1d2b60a', '42bf64078e01da1120db0ee43bc6aa0d', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. Kathmandu is vivid, __mercenery__, religious with small __shrines__ to flower-adorned __deities__ along the __narrowest__ and busiest streets.'),
('1488ab7bc02db6cf0561d68d70f23f4ff330797a', '051cf9e945fec100070df94fca738c28', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. Evelyn Glennie has __brought__ __percusion__ to the front of the __orchestra__, and __demonstrated__ that it can be very moving.'),
('f866c8d0782ae2b197cd9761c93978bfba4b8dd1', 'b72d12f23595d33f43977e905c0efd23', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. The Gadkaris were a __hereditary__ __military__ class which was __garisioned__ in the Maratha __forts__.'),
('8c001e7b2b05a565bf2d7ad9150b8e1ce6d7a3c5', 'c89157c2536f687349e0136780b0250c', 'From among the words given in bold, select the INCORRECTLY spelt word in the following sentence. Reena, who __devoured__ foreign __coloquialism__ and __trivia__, __successfully__ diverted the conversation.'),
('12987d579a0ec6579ed65c7a19012e9c1ba8c169', '1573aeaa0153079f3aa8acb64d770be8', 'Find the part of the sentence that has an error.

The couple /preferred to walk / until the last house / of the town.'),
('62aabf1e5f4df5aff1968fae94025f4cf9373e3a', '462f077692e27bce2372fa2f76ea29a2', 'Find the part of the sentence that has an error.

Ramayana is an ancient Sanskrit epic; it is believed to be written around 500 BC to 100 BC.'),
('e25a32af213a5d3b83378058442ca209844509b8', 'f67d15501d260c3a4690a701c042436c', 'Find the part of the sentence that has an error.

Hard had she /thrown the basketball /when it fell /on the ground.'),
('9992415ec0b45da54c5b6a0408891989ba464a3c', '70a8f33054bda98ced04ce1893c797db', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The project was completed / more quicker / than expected'),
('3c7b3e270c140b6de5aaab9a4c9ea65d3e68ba47', '389d28c599771477f7892a276bee859a', 'Choose the best way to write this.

If you had apprised me about your problem earlier, I would have allow you to go.'),
('671174a44e62a905a8e7e18248c486ddeb8a7e45', 'd5efcfdf2d87a3ad614baac00e105176', 'Choose the best way to write this.

Harmit is not innocent such as Uday.'),
('4a2a95143802b6d0482a0cda570e43c792d3b302', 'fe0dc5747d80fe88acb911bef4ec1ffa', 'Find the part of the sentence that has an error.

When it / come to football, / my brother is / an addict.'),
('46c05a42847032a1e3e5c672f330ada2768af902', '5cdcea18792e9bc6be29a57e0aea8dc1', 'Find the part of the sentence that has an error.

Since the little girl answers / a few simple questions, / her parents say that / she is too intelligent.'),
('d94ebd01e7404789b417805d06131f99ba319725', '59e2758bca9ef1a9673b2c0b08d5215a', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Mrs. Meera and family / received his letter / a week ago'),
('ce83ea7d8773abd5d4a6309c3d9dd1903cf6c0f0', '9df135888b915cedce2323226ed57662', 'Choose the best way to write this.

Petrified wood is type of fossilised wood that exhibits the original details of the wood'),
('0feecb7d2249da32286803be7a98c55f78fd9eb9', '820d5dde2824b74717e92f37f5254463', 'Find the part of the sentence that has an error.

The meeting / will taking / place next / Wednesday.'),
('57c92562d103ba2401a8ea7e5daaa640fc788b04', '1a9b89ba254cc2a8af0631f60c831aab', 'Find the part of the sentence that has an error.

Please remember to take / your notice to the reception area / if you want it to be displayed / upon the bulletin board.'),
('475035fe3ce082d065b398d83acb2e6e16b674e7', '9ce560dbebc0452f1de6a4b9b29d354a', 'Find the part of the sentence that has an error.

Today she said to her friend, “You’re the sweetest person I have met ever”.'),
('4ef7db05ca2c22aa3a933b200576013e70ad993d', 'd42833dafb2251dc1b18facb96057f85', 'Find the part of the sentence that has an error.

The class / teacher was / wounded in / a leg.'),
('24f298cfd283d3448a33f82d82f89204469e30f6', '54d118af4488de9d0c072cec6ded7f27', 'Find the part of the sentence that has an error.

I had seen / her with her mother / in the cinema hall / yesterday.'),
('1a86018b39c7eca17af9755e3027136cca415490', 'cf47ee71a33bd096968c62674dcff054', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Mr. Narayanan / is a rather / lazy man.'),
('2e64cd72647f2f369535f08496f35fc3cf4ca81c', 'ac36c35786f5bbf95246c45191948150', 'Find the part of the sentence that has an error.

My students are / waiting for / their flights / at the gate no. 6.'),
('79f622d92ce159a77f342ea2ced01dc63ce3839a', '574c719d65a56de68d6b488310d89c57', 'Find the part of the sentence that has an error.

She will being studying for her exams tomorrow.'),
('180942894f75e94499e84ea17ad013564ce4c3ef', '10d364c99e79417fc2e7ff6c6f95b64d', 'Find the part of the sentence that has an error.

I am writing to invite you / to give a presentation / for our Jobs and Careers Conference / for engineering graduates.'),
('8357adc485a81e138992f6f964cf66ba8acd6452', 'b6aa0a2cc9255dbe543e2ec9af7c151f', 'Find the part of the sentence that has an error.

This artwork / are a wonderful example / of the period''s vogue / for realistic style.'),
('4e4812dd5e359dd600b5eff8187b2d443be2fd78', '8a0314be79535d3773bc3b1eac321104', 'Find the part of the sentence that has an error.

She was singing / beautifully in / the concert hall / last night.'),
('d751b6e2b1ec4608ac896f561940c24f037a93f3', '62b8b4cf3cb0feb3af3bca7ab3fdac69', 'Find the part of the sentence that has an error.

Emily is a American living in Paris for her work.'),
('6aa6f89156ff69f3ffdb75dfd1c97e7fa058466a', '8b0004a400e7ee0ff726767e8daccadc', 'Find the part of the sentence that has an error.

This is / a doll / and there is / a umbrella.'),
('b0c8671beb63b7a38ba59da6d4fe416704eb3359', '771181a10c20ed562d63f6afd75b7b58', 'Find the part of the sentence that has an error.

There’s an quiet street down the left that you can use for your dance practice.'),
('0e921d30f14601f9932e669603def10d5074ea47', '31ba8ea8387c6b9dd3f01eafeab5bf57', 'Find the part of the sentence that has an error.

A great / culture of hospitality of / the Spanish / is well -known.'),
('e82ede64d3310a555c732790cad48fdcc3dc5c8a', '97080112729551a66ac82a1ac563d9ec', 'Find the part of the sentence that has an error.

After your insistence, / my sister / checked / a mailbox again.'),
('0b7662ebeb2e0f836b42bbbe7a5ebb263fa47268', '9796c95abcee968d3478c786eb7a8ab0', 'Find the part of the sentence that has an error.

We were grateful for a book they gave us.'),
('8d7fa2977b0e80baca382d31dac691feb8a2a074', 'bcd426b5c61c3125b027bad2c0cc436c', 'Find the part of the sentence that has an error.

I am understanding; you like her because she has a generous nature.'),
('b868fd90d797690aa0408feb7649c4a1b57f05d1', '159d768165930bce605d6a8d1edbb888', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Since his son has not yet completed the age of eighteen, he was reluctant to fulfil his son''s demand of getting a motorbike.'),
('8771f7241ebbb308a36ed7d7027de9e1abc6c7e0', 'd2ba7cf26c2c89b456cf52cf18b91889', 'Find the part of the sentence that has an error.

When he resigned, the company offered him a huge sum of money but he refused to agree to it.'),
('88778d9c4183d15d797fb65a5a1ea538c7e595d2', 'b36241fdbc70ecd8e739561c6ded2bf9', 'Find the part of the sentence that has an error.

Mrs. Gomathi was that tired and weak that she could scarcely walk.'),
('7d9880e9a640eac241033eebeba1919b3809209b', '71163893c6bfcb42e150c095f581b1a9', 'Find the part of the sentence that has an error.

We were driving home when suddenly a deer runs across the road.'),
('e8e9e0d45c0716cfbd372394e1de6362eda9bab9', 'be46d0d9c8787a84fe1425261231c989', 'Choose the best way to write this.

One must do his/her duty proparly.'),
('fa3631f1a8c5896ffca761b97cc81a9b7399e927', '29a93cc2828deae90fede616500a2259', 'Find the part of the sentence that has an error.

His energetic attitude showed that he had soundly slept the previous night.'),
('18e6e4d674243fc7a8fd14bda260a61f05b83b2f', '2a914055564be66079924eb7112e58d0', 'Find the part of the sentence that has an error.

Mr. Vinu has never slept in a igloo.'),
('ba0da7e7846278c7df98363e651ff5fd18932f87', '6afc207bcde029d71b6701ea7625ab17', 'Find the part of the sentence that has an error.

The art historian argued that the painting''s value has been greatly underestimated, and that its unique style and technique deserved recognition from the art community and the public alike.'),
('7abcc5c6b38431a5c33ea78f4e420d2aff0d3031', 'cb0d5712fa639265d8c262a31827901c', 'Find the part of the sentence that has an error.

My neighbours were serious injured in the car accident.'),
('c17a5422a6b771cd0d5c35d16be6d73f6d6b3ce3', '64be99c298bbc802792db4d93767d29f', 'Find the part of the sentence that has an error.

I am working with him since 2002, but even today I am unable to understand his motives.'),
('bc5430469af218cf315afca17de76bffe570761c', '4ef3e6c7b5da53e8239b43baebdedb33', 'Find the part of the sentence that has an error.

Ms. Malathi is living lonely in an apartment.'),
('2091277b32d92c8c4f1fdda26cb0f30e90d5cf5b', '2be66f0e19eb51392de825621c8be2c3', 'Find the part of the sentence that has an error. If there is no error, choose “no error”.

By the time I reaching the metro station, the train had departed.'),
('345c936bd19486c05416ffda261874160d4ba773', '9f337432670453fbad92e1156aa65882', 'Find the part of the sentence that has an error.

My father is comparatively better today.'),
('e48770e2928c9cb0f58eb5edb67f65baa07d7427', '72acc182552ea4aebc17d01b7228d28a', 'Find the part of the sentence that has an error.

If I have recovered from fever, / I will start going / for
swimming classes / from tomorrow.'),
('c04f21b7e4cb0a21c0f9a5210d27a11bb984bdcf', '105eec3178fc3d3f0a6b5ff4ca4ba2bd', 'Find the part of the sentence that has an error.

Last night I dreamed that / I am looking for the/
abominable snowman high / up in the Himalayas.'),
('96168d5389607ceeb447b69c50d31eb4e43de6ad', '76ef1500c35abadb52bc5b6ab3643fa3', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

When my father will come, I will make sure that I discuss the
possibilities of a new business venture with him.'),
('1e6bf79cff4fced253a53571d796eb3fa13343ca', '2401bc64d7829e209a5a8ed50394be9c', 'Find the part of the sentence that has an error.

Soldiers in / the Indian Armed Forces are / trained never to /
fight cowardly.'),
('518c6685c415306b0d909388c2ff4ac1be7f700d', 'db596c02420cdb422b7f7d61023e3029', 'Choose the best way to write this.

The committee work diligently to ensure fair and unbiased
decision.'),
('572f89a7a63ae054782e59888275ce9359f1982f', '173f1f09f2e8270f0c54de5985534ee6', 'Find the part of the sentence that has an error.

The people of / Jammu and Kashmir / has emphasised and /
appreciated transparency.'),
('96b72fb13b47f6f92f837cc8cfacd4d39a58dca3', '7b68ef3f5d4cb17e411f5aa126483bac', 'Find the part of the sentence that has an error.

Himalayas include the highest mountains in the world
and feed almost 20% of the earth’s population.'),
('c0e3e48b9cb4685d9bdac5b343a42fe4602d9923', 'b62fab2c9d21132dcbc9e74fb3b612df', 'Find the part of the sentence that has an error.

Mr. Sukesh and / his family / ate the / food greedy.'),
('b0f8cecd462597d6386b7a7b53097f075ea745d9', '1e6a43c6140e362dbc87f0ab80e8aee7', 'Find the part of the sentence that has an error.

Ramesh licked (A) / honey and (B) / said that (C) / it
tasted sweetly. (D)'),
('d8c5eeba2749c6df5d4ff7d036199e06805cc9ec', 'e56859c77c5d87f8ef077321cc3a4613', 'Find the part of the sentence that has an error.

Mrs. Rani / works for / a international / school.'),
('a45c841f86731e48e7e8ede7e4983e3c18b3348f', '9fa67d29a37332813bd49acaab4757e1', 'Find the part of the sentence that has an error.

Most of the committee / are here to / decide the fate of /
this ancient building.'),
('2ec20b6760eb630e1588ddc8b678657a7281e9d1', '24b00bb52ec45defe3af93076c200be1', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

When Ramu was working / as a clerk, / he asked me
money.'),
('7d7471fdfc233329b1d39e7bb0486f9d135c9326', 'c9e791f4dbecc537f0333267b2addaaf', 'Find the part of the sentence that has an error.

There are four tributaries of Ganga and it is ranked as the
fifth most polluted river of the world.'),
('7cde5fd7a1847ad82a4d38b0d06d06513b54ac13', 'eae23e5738d176042e544869673f6379', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I had done / my cooking when / Vishnu came to see me.'),
('f0fe207208a2c4ca66642e9142df476e419627be', 'f9fe9a32a94570dcee98da4ae03d3911', 'Find the part of the sentence that has an error.

Had you been / working regularly, / you had completed /
the project yesterday.'),
('a8464abc7cc3a783e7c05f2dd0041e0968801678', '5f83a44ec21670b8ca4df4e3438c7d14', 'Find the part of the sentence that has an error.

Raveena has made / up her mind to / carried minimum /
luggage with her.'),
('9a38ce865779447bd45e969a7a833a791a7e729c', '008611c224f5f2daa8cbe6f12672afba', 'Find the part of the sentence that has an error.

For the past / three years, / my uncle is /away from home'),
('f569f5e2c18b59624361d5206d9de3fdac84eeae', '5538e92ac4acfbc561b7601be79aac02', 'Find the part of the sentence that has an error.

Mr. Raghav / brushes his / teeth four / times the day'),
('d67d5fcc3e685e3ce61b6efb06e7d2d6c212c4a5', 'a6d1d948786a860738cad84ce0c672aa', 'Find the part of the sentence that has an error.

Mr. Prabhakar was first man to arrive at the venue.'),
('44c159afaeaff5bc7958b9ac187ed6ed40b9c9f9', '3fde17616a22c8be4070b338a4141449', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Although there is no proven data, the Centre for Policy
Research estimate that India has the largest stock of iron ore in
the world.'),
('4c2a5d2f9bcbd467728c951e557d98124e9445ea', '0faf34bd61355436f9de954f78d62f75', 'Find the part of the sentence that has an error.

He has been (1) watered the plants (2) for one hour. (3) No error'),
('fc87b154110bbd0c5f0d6f98206ee6198bde7cf8', '5595517c02ece847f4fc880743bac281', 'Find the part of the sentence that has an error.

The toast was raised in honour of the chairman yesterday at hall.'),
('6c0f267c185322a79d2661c38c684a00938511e2', '173f188346e4f64db94d6c0918baff37', 'Find the part of the sentence that has an error.

Hiking across an Himalayas is going to be a tough task for a beginner.'),
('4d5f0e1bde9c91d51d6423ed726ccd523f81a0f8', '2cc2cb36626d2334256a8a6ec6837348', 'Find the part of the sentence that has an error.

Children should watch TV from distance as it will affect their eyesight.'),
('83143bdd0e2c7743a4dfcf0f0e94ea8775386c0a', 'e5c163023dbae30ace19174587173631', 'Find the part of the sentence that has an error.

My friends / and their family members / have gone to the beach / two days ago.'),
('d805dcc9b8a6967080a2ab2b3df55127212c634b', '13e2281a58c11833cb370a0f45316cfb', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

By the time she retires, / she has been teaching / at the university for 30 years.'),
('a457c742ad7cbc3c9902697e8b6d7c53ab863c05', '9a620c7a6f73be8c0dfac05f4fb9f95b', 'Find the part of the sentence that has an error.

Paul and I played tennis yesterday. He’s much better than me, so he win easily.'),
('45600c745abf5322c4c317eb0ebb7bf7204baf1b', '3e5cd75a8a30025d21f2a73b612eb202', 'Find the part of the sentence that has an error.

He was consulted seldom by his colleagues while making important decisions on financial matters.'),
('80bd32f68a884a5c5839637c1e432d00c8e3f5a6', 'b4c1173384d718565e2452ada3c277ac', 'Find the part of the sentence that has an error.

The Prime Minister and a President are visiting the town day to see the preparations of International Seminar.'),
('f3eea430595cbfac52b63c708d7e09066b009026', 'a9e1133a1420b7c7415022ce8f083eac', 'Find the part of the sentence that has an error.

We have to be cautius regarding the impact of global warming.'),
('fa377b092e4f790cbfdb29dd0db6a482a4394734', 'd7208f024420c0bad468a45baabb5309', 'Find the part of the sentence that has an error.

Due to its fragrance, the petals of an rose are often used in perfumes and cosmetics.'),
('0664533776e80c94332df06c802082a8a0f68d0d', 'ce4adf8b6f68e46c8f5806ebca27e1ff', 'Find the part of the sentence that has an error.

She is enough wise not to interfere in their matter, once being insulted publicly by them.'),
('796bdc69392139f886c5256739c1c2097a919134', 'cabd076467804a73bb62485fd2f0ca9c', 'Find the part of the sentence that has an error.

Generally, a cycle has an seat and handle along with two pedals and a bell, sometimes a carrier too.'),
('c5220ad5b6249fdae5b479ed96e02719e6965da3', '80876e6bbccc055a5ca95b8c5387b5ad', 'Find the part of the sentence that has an error.

Netaji, a hero of Modern India, is remembered for his contribution in the establishment of Indian Army.'),
('fd73ac5278c90de4162c1ee463d67e52cf12db00', '71d308e3903a15b22f05218942c9105a', 'Find the part of the sentence that has an error.

Everyone should respect those parents, teachers, and elders.'),
('083a5a667f185a3591cb85344c01f34a92af77e1', '830c45ec57446014334f1bfba0c38069', 'Find the part of the sentence that has an error.

The speaker’s emphasiss is on the present-day problems that are being faced by ordinary men of India.'),
('11cfde367e9ef540fe60bea42b31f26477040a87', '80059f9a16472dd45bf54c9b46cd433f', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

They want to live in first floor of this building.'),
('3b91917043d2a5859b78a545d745b8cec7957ee1', 'f8f9c4257ec00debf0320fede46abf29', 'Find the part of the sentence that has an error.

We / has seen / that movie / before.'),
('980dff5ff75ab017ad421acc24f65cc32a63bf29', '7ac848f54266f0100a7f7b36ef9eed6c', 'Find the part of the sentence that has an error.

Roger went / to an United Kingdom / with his wife / to celebrate Christmas.'),
('e0674d247828c1618e0b0e2b5bdf2d3e6fc16bbe', 'c8fcdd67e1376f84330b518a5f524a63', 'Find the part of the sentence that has an error.

I have a dog and a cow. / A dog is black / but the cow is / black and white.'),
('f343ce7622e30122704a6949a4b5af903db60d0c', '712ba4f4f31467588abdec204c9e37eb', 'Find the part of the sentence that has an error.

(1) He could / (2) be pass his exams / (3) if he studied harder. / (4) No error'),
('2da3f844ac055acc09ddb6d8aef8c464c6746a7e', '7b2d6d6a1d0d4ef68cfe917bfedd8770', 'Find the part of the sentence that has an error.

My relatives shall have reached Amritsar by now.'),
('375af09f1854917ad49eabd5b458b312cd768598', 'cf9a8ddcab3e061645952fc025921c01', 'Find the part of the sentence that has an error.

They will start their journey after the breakfast.'),
('bbc90703d361ae3d5ec758a8804473f5b93c4663', '8132c220c0c2f739db9d5f4cc5e3b320', 'Find the part of the sentence that has an error.

They had been dancing / for an hour / when our dance teacher/ had arrived.'),
('6bce0b56811acb6c8e6bd3a407bb64594720fa98', 'a5d8454ea3a95a3a12896e6d78af2e53', 'Find the part of the sentence that has an error.

For an all-too-brief period between the late 1980s and the late 2000s, a world was characterised by convergence.'),
('a58558f27b4bf2044d6cec5a101a90ea0cac98a3', '73482b7c9494674a831fdbbc1371f579', 'Find the part of the sentence that has an error.

Shelley and Keats are great writers, but I prefer the last.'),
('a4a9021724bb5dbd7fd15bf7ee39cb9bb08ed00f', '4fe874df7acedee7ab9683d4d4255d6b', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

This is the first time / I ate such / a tasty cake.'),
('91bb7e77fdf86585cfe2813e0bdb3e628ae50f7e', 'e7c65ac7e4e197ca6b61ce2a8a77e977', 'Find the part of the sentence that has an error.

I want to give you / an information about / the missing necklace.'),
('48871de32723525aa731f550c38d5ade147d5c7c', '01003389fbb1f0b8dc533176acbaa3ce', 'Find the part of the sentence that has an error.

Manisha saw an old elephant / in the wildlife reserve / while she was / on safari tour.'),
('c1c94294973e571c5ffc254a5c1f712e538a5d77', 'f6a2562a5fc7850599734915290ffee2', 'Find the part of the sentence that has an error.

She is very good / in playing / the guitar/ and singing songs.'),
('8a0cff46ed46a25908ac43244e7bb9f3a503d0cb', '9e94ef9225fe94407163c3ef6b8e9fa2', 'Find the part of the sentence that has an error.

This scripture / has been /translated in / seventy languages.'),
('f638cb99a7becaee232f26ce00df10513e51b76b', 'ba3889df064138d2b661651c3821273e', 'Find the part of the sentence that has an error.

She was writing / a letter to her grandmother / when the power / gone out.'),
('f4f1f44dc69f665aae10033ae693f09dd194b075', '1bef8f6ebb1cdef41f24110a143e2a4c', 'Find the part of the sentence that has an error.

Mr Sharma would have left / the station / by this time / tomorrow.'),
('d00a6ba17f2ed08abde33701b3f3589bde656962', 'b5e94edd8113949333a925f99a9bda86', 'Find the part of the sentence that has an error.

I had / a bad habit of / waking up / lately.'),
('c1ad69072ebb6dfb90e8dba1f59df5d7f906507a', 'b6f59823b6844c4df64d286be2ca7635', 'Find the part of the sentence that has an error.

The platinum is a precious metal.'),
('8697e0ce78a8608014efe317ef9130d23d99f207', '5a3da658d8ccf83b098ebafa986d656a', 'Choose the best way to write this.

This is the eldest standing structure of Chola architecture in India.'),
('6aadaa7f608b3a286a12a48dcb42a655364c413c', 'fdf9877d9443670826f8c6528e40ae40', 'Find the part of the sentence that has an error.

They decided to / travel in train / instead of driving / to New Delhi.'),
('3a1ea5923a050bbf0250292a97faeb0c165813d6', 'd09fc229d9c9ca9e05168cc6f62dd176', 'Find the part of the sentence that has an error.

Radha will have learnt cooking by the time she will have married.'),
('e65e7079a858869e8790a02ee337a38ba25ffc27', '1b8895e0cde45c01b12dcfd14c91be2d', 'Choose the best replacement for the part that needs improving.

The SNAP-10 A / was launched on 3 April 1965 / on a Atlas-Agena D rocket / from Vandenberg Air Force Base.'),
('661544e363d6941f93af65f23f89e795219b81ba', '1542f9e5547584139c31196dbe92c75e', 'Choose the best replacement for the part that needs improving.

This car is lesser expensive than the one I had come to buy.'),
('58c5db6e824b02579fd84d4b12313b0aa4d57799', '6097337c1f42131ee25ced8f6f7dd44a', 'Find the part of the sentence that has an error.

We think of the past history of the world as fixed but of the future as undecided and open to a wealth off possibilities.'),
('4ec134c346cfd3b5bc06d68fa7f4ba4df51e0ec8', '1dc9b1b816c9fc62d2f43217d7ec2fe3', 'Find the part of the sentence that has an error.

Henry is known / as an excellent writer / and good communicator/in English.'),
('e2621a4a1aea1caa454053489e3bb0dfc1f32529', 'a1249654611a10954cbc6ea157ed1111', 'Find the part of the sentence that has an error.

To much seriousness hardens the world, pinning it down with rules.'),
('9150763256e8030e1df52c74b2bfca6d7177659d', '49d919a740e60d135f699cbf0646c06b', 'Find the part of the sentence that has an error.

The boy whose the sister is ill has left.'),
('954f903f9805a4ad60d8ab651a907a0f8271c55a', '0224aabc00f77192e10bfb4ea14a9e17', 'Find the part of the sentence that has an error.

If he had paid / attention to the announcement, / he had not / missed the train.'),
('e83c33756cb14e9577bf89a64517157cdaa2194f', '778e9bbab5f2faa0fdd5f22b9b3504ed', 'Choose the best way to write this.

He is the better-looking hero in the entire film industry.'),
('daa9bfde9d341cbb06f812c82c67a322cd986a48', '6ea9a41c0b56cf0cd9864f92a69288cc', 'Find the part of the sentence that has an error.

The new software / consists from /several features / and tools.'),
('d8bc9692db2f8380c200d26316eb5f8ae7e0e107', 'fd6eb9e3d0671302f985091e0af10bcb', 'Find the part of the sentence that has an error.

If you work hard, you secure good marks.'),
('6322922a4daf3106c1930831d31f12bfaf0d17e6', '3133de242f7c2d5fb2103a6badc95493', 'Find the part of the sentence that has an error.

The cholera is a frightful disease.'),
('83f02f43a3a8bd8ea2353e15ea09df4fe3d581ef', '4f93855508897d7f63699d11d012d7a9', 'Choose the best way to write this.

The boy told his mother that he saw the tallest giraffe at the zoo.'),
('93015928f1668de04d662fd419f05a1c83ff421f', 'cee3520f42fda4e1604965090a296e9c', 'Find the part of the sentence that has an error.

He / lives / in 45 Church Street / with his family.'),
('ae663cbecf9c909d0aea7baf0aff7f18c96e277e', 'c9ab0a82222e92d1409192423892d8ed', 'Find the part of the sentence that has an error.

He sang / beautifully but / the judges were / unimpress
at the end.'),
('fcc4261ac6bd6deda3c379b6cc5aaf817f2dfdc0', 'c897fb9ff701b27de8c4262d142ab56e', 'Choose the best replacement for the part that needs improving.

Radhika is not capable on participating in a national level competition.'),
('73f8ee806f92ee1b9076faa722d07f90ea3f8b78', '0abd263f4affca078633c06520677d43', 'Choose the best way to write this.

I like my puppies, Mac and Matt, but I like Matt best.'),
('f232f3b860e2489355a1987fbb37d67213c95eb1', '979c38a298cd414f439d7875383161d9', 'Find the part of the sentence that has an error.

The current state of the literature / on the efficacy under cognitive-behavioural therapy / for individuals with generalised anxiety disorder / suggests that it is a promising treatment option.'),
('bf2b1b29b96fa51fd5c2a085f1f99266e6bb6c5d', 'fb2d3c16c88f0d0def012777677686bf', 'Find the part of the sentence that has an error.

The rich / should / help / poor.'),
('6359ffce38c097bc4c6a23c7fa723b6d193547a0', '6247376fac14617c923b841c8452cd2c', 'Find the part of the sentence that has an error.

Suman has bought / a black and a white shawl / to wear with / her new dress.'),
('f6c0ee23da3dbc8efd0333e5df7663a596fef598', 'a796ba53753d448375c7f2f30a3919dc', 'Find the part of the sentence that has an error.

Washington Irving''s writing career started at / the tender age of nineteen when he joined / his brother Peter''s newspaper The Morning Chronicle / as journalist.'),
('e74a67e8a4d611eca48b225de4bf2e51557c7fbb', '87ff2014d3cb084fd2999ea2a0f95a83', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The food container / is not enough big to meet / the demands of the affected people.'),
('a6bead4c154210197f897ce510cdf8f7b4e0aecc', 'ce97884b27326d30053cc6d8ed4220fa', 'Find the part of the sentence that has an error.

The team of scientists / were conducting / experiments to test / their hypothesis'),
('c5e220f3cd7e7baf90370b36546b38333f0d2d14', '9885fc0b9ba88bd71e304cf27d582511', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

With reference of your letter, / the organisation wishes to hire you / for the security services.'),
('28383f434b12d4a4e35aa22ca184282309189afa', '300248308ccb60998f1c24536b2b0e60', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The soldier met / a fearless death / fighting on behalf at his country.'),
('db51f8e134c1f9377b12a0d3e0e685651424e295', 'a6b7f68508242d53958fb3dffd47aff3', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The man / is a / social animal.'),
('d09e1403ee73563f02d198ff5ed3f40c051b3f46', '6d05f3694440a53606618d4d557ce2e4', 'Find the part of the sentence that has an error.

The poor undergoes / several problems in life / that
could be / solved with money.'),
('469bccb342caba060d6a60b964a72c0c2de5caad', '93e78bdb77eb9fe8b5095d625e685492', 'Find the part of the sentence that has an error.

The politician was accused / of accepting bribes / and
lied about it / to the public.'),
('1be99997008366320d821001ef97621864205158', 'f4ddd5553ad4314551fdf215428a41b6', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

After knowing truth, / the jury took the right decision / in the case.'),
('5df365af63ada6c06430ffc59f802de87265608e', 'f9dacde0dbccbaf15ef830b00d2567da', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The availability of funds will be / ensured if they all tried to / submit the proposals on time.'),
('2579a460bca3b62253959df7bdc84d910a127a80', '489dafa3b278a3b40beb0151952e3421', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I can''t talk right now. / I am being really busy. / I''ll call you later.'),
('52a0e87df377b5e79577c932ad4822249656356e', '0a70473abbe88d5c7366049d4ea3c0ed', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Aniket lives (A) / in the small apartment (B) / in the suburbs (C).'),
('b12023173b467d8fdab44a72bff6c166f29837fa', '7a5a0cb72727696c3d8904b13a277d45', 'Find the part of the sentence that has an error.

Sky appears blue / as it absorbs / all colours and /reflects only blue.'),
('fce65a0549a46ce5e4955395f983bf3177b1d56f', 'dbfcb6a7d48c98bdf178a8bad7fca90c', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

A celestial body or astronomical object is / a naturally occurring physical thing, association, / or configuration that happens in the visible universe.'),
('f3e86aa971cb2f81ba694f09a973233fd425b7a4', 'c82a4caa61a72ca64631d78c6083025c', 'Find the part of the sentence that has an error.

One of these / boxes have / the portrait / of the heiress.'),
('307719168a60a303985d1c0473f3ea2f3d542a5e', '99fea9c79613f567a664a70d138e2cd1', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

You can fool some of the people all the time, and all the people some of the time; but you cannot fool all the people all the time.'),
('ebdfe9c0ef8ad618dcef6956101c33bfa973889b', '5e0e949b80d287f8ee951b31df8323ac', 'Find the part of the sentence that has an error.

I had gone to Siliguri before I go to Raiganj .'),
('871ee6c150da3429cfd01ee2411f6fca1a9c41e3', '65c2b6be2f4e049bf1f7ad522f0e56d5', 'Find the part of the sentence that has an error. If there is no error, choose “no error”.

If things were not going to be normal / after the pandemic, mankind will / have to accept the New Normal.'),
('2f052b45fb6d4da102b26f54422ace4273ef839a', '5efc251b77e446ac67139be65c19e3e1', 'Find the part of the sentence that has an error.

I am sure that / the postman would be / coming shortly / to deliver the letter.'),
('3b8f4b1a276a0bc8fb96d1d1e270a830541a627a', '4d805c7a955d6528eccfccd05b8f13ae', 'Find the part of the sentence that has an error.

Maruti likes / adventure / stories, especially / an adventures of Tarzan.'),
('b94acd1ed18c1f8f20f379d9cd59ddc1bd24769e', '2e7112dcf8edffc03b99afd0ef7b1292', 'Find the part of the sentence that has an error.

The historians / are a great / asset to the/ field of academia.'),
('0fc4746357faa3311c4ae3924b6589b2017e5e87', '345277f5a945fbc91e81288ec1297d76', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Anti-party activities / improved my relations /with an opposition.'),
('95150dcb614aaea9b3bca277e6bb208c4b4d6007', '4abb25f3b86cb5d900477f7f66538e33', 'Find the part of the sentence that has an error.

You wash / the dishes / and / I dry the same.'),
('3b652f9b7b1746546775806d718df22612dac04c', '2f6b8d2cf761263689e1482b1fccba2d', 'Find the part of the sentence that has an error.

She is in / an hurry / to meet / her brother.'),
('cbcd765ec8cd329233cec9e7f020eba74850b558', '18a75868159f65463e2ff099f8ea1322', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

When he buckled down to his / work he became the slyer / and cleverest of diplomats.'),
('5df34206fb1fb1aa95fd147f235004c866ba3dbb', 'a07a23457ead7346a0f7be1db88be366', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Neither teahers or / the principal revolted against / the new education policy'),
('e86e0d9ded45bc5ecbc993beeca37686bf2a83cb', 'f6976d9e603f2ce0b48eca1694c88502', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Humans have rapidly / changing the balance of / gases in the atmosphere.'),
('cb181a8597ae052e97fcfae535fec45829df892d', '806747577306e4f93bfd83091dd97dbb', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Largest farmers usually / have more money, social power / and local influence.'),
('af3f2295d1f00e999f005520884a6dbbaff289df', '6c16d0b71d94ded217d92eca6a603720', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I want all / the culprits to / be punished immediate.'),
('1a766513b669ec1337c59ed0e300cdd4546b6652', 'e534fb32c04bdff427c1eec58dd034a2', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The government have a rudimentary plan for an / ecosystem for defence startups / to fast-forward innovation.'),
('ca94acea84b4607663e2b86523d296993d02afa2', 'd9ca4a09e7c523869526a9ada1d4d423', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Fires in California is / sounding alarm bells / that cannot be ignored.'),
('49289f32c7fe76de86d91fa4e15855673347da69', '86a365886b8d01bea72d9ad2cabdac8b', 'Find the part of the sentence that has an error. If there is no error, choose “No Error”.

He consolidated control over all the / provinces of the Great Britain and some / of northern Gaul while Maximian dealt with other uprisings.'),
('e6838a9658bb86bf981d7edd550efa231a5b0cbc', '428804215b9d2af564ced9afa894beb8', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Sorry I will be late as a flight / has been delayed due / to bad weather.'),
('0016747cf6327dc79d8e33dab1967ac9ff184deb', '02a64260774ce29aed01ef95efd8c0dd', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Ram ran back to the / window to see the bars dangling / a few feet before the ground.'),
('fb100d88e9f4ad56d513d87899cf829ddcbd7ace', '9a6aaf462a3dd2677ea8e6e5dd8246e4', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

An appeasements policies / were all but a sham to misdirect / the local groups.'),
('f3c81baa0fbe80ad040881fdb6406c8d90895708', '4240b201b82ad0f4641e2d7c88b8f4f8', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Eddie just panics / when it gets close / nearer the end.'),
('fa71c3cdb1aec9d16f7c0bb29fbdb8e80d0c0be3', 'd0baae711490442fd9a74545a3bb61e3', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I have never seen a man / get off his horse quick as / did that stranger Englishman.'),
('f5d5465dda92ed9b4b9c44b598abedcce7e83445', 'a00f4731c421f9eda0fa9b7a55fbc3fb', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

There are already many examples / of great technology that had / born in the United States.'),
('f6327df6ce26ba0f8c0177085d5acec1c295723f', '85b482cc842bb6b94e95d53c75396a0a', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

At night, lying sleepless, he considered / sending messengers besides the country, / secretly, in search of his friend.'),
('bdc03941cb6fbbb3ec0d49671c67d80265e4fa87', '8f5666342a1103a979369584bc941316', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Neither Ram nor / his sisters are ready / to play the game.'),
('60b0a1e2cb1280ccda56f0bf6d9a35c2dbe8021d', '3c31c61de30f8674bbe33bc3acaa947f', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

He best understand that / because of the fight it is no / longer his decision to make.'),
('32e897e4cd788deb67e9a50a4dfa6ab89c1e185d', 'a080637df4230f145aa5519ac1925b1f', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

In practice rounds, my caddie, Greg, / and me works on my short / game with a baseball glove.'),
('a8a637d92c68a583900e95e9bea4c3fdb1e740e6', '33515c56cbb31f9670de44648a5bb23b', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

‘I’m going to get / start on some / homework’, said the professor angrily.'),
('daf438ec98bb366026a94ce80b331d527db42a7b', '675834ca6f53ecb9fe40c0cbabc2a1ac', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Raising temperatures in the / springtime signal plants
and / animals to come alive.'),
('28396e7a51c110896b102f9400f8bd9ce79f3e32', '888b7dd98c33fa970831ff56a08c62df', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Most impressive / was record breaking / 75.6 FPS on
Crysis.'),
('025a8bf8b56083a4517f6b3ebf8e9672462dc9ff', 'a2f04810ba63f23ad7974d416e4def4e', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I began with writing / one a week and / now I do so every
day.'),
('74f0d1436e866043e72487978ad9d7e38f2ffbb7', 'cdde955a774fe964b60e0fd44413f1b2', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The recent discoveries / have risen hopes / about possible applications.'),
('a971ad3842db5d1631c373822a9553d17c0e0ad4', '2239181ca3a0bcffa7236eb0edcf14b5', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

Today, in fit of frenzied rage and / jealousy, you would have / killed me, your brother.'),
('680eb1656a051cb70a67f3da100f3935421ad820', '356d70b4b33bd861a308cebec830bd62', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

I will never / judge you for / yours impromptu performance.'),
('035dbf2cbecd6f968bc4b8d67250cb4cb6db2d9f', 'adab1cfdf37b139cfcc60b1cc471b4d3', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

If conventional arrangements and / patterns are made more scarcer, other / arrangements and patterns will spring up.'),
('a7988e29c6ea1e7fda4b5c06e2dc928817e1c638', 'fe6e804d4651916ad4ea12779d10464f', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

You care for him / even more than for myself, / he cried bitterly.'),
('4463e22febe861c220d3a967204d88cb2646de83', 'd27aaae382896cc2050b49d7bfdc3d52', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

As per the study, mosquito-borne / dengue fever infects little / 400 million people annually.'),
('7639e853d52acba5fa86c251c1e755c28f525333', '1829a63fd7c8f9a5ce2ed4517a0b6359', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

It''s 4 p.m. local time and quite a / large crowd has gathered from yesterday / evening around the giant stage.'),
('eec8ddeb039fcef974dd4627b082f44cf01b6033', '8ebda19d2df085a52b72c0ba842ce299', 'Choose the best way to write this.

The mall just opened and the visitors arrived now.'),
('0e850c8c29a9d0dd3914b488539463353282e0b7', '49070cda3c735a6d7a8280197a11c53e', 'Find the part of the sentence that has an error. If there is no error, choose “No error”.

The reduced air pressure on airline flights can lessen the amount of oxygen in passengers'' blood for twenty-five percent.'),
('99189e52b2612dcb0fd6678a071fde0436219ce3', '548e40525c599117323fd4c870e253eb', 'Choose the best replacement for a word or phrase in this sentence.

Everyone called the reporter a daredevil after he came back safely from the war zone.'),
('971ac16c1398d34d3ca1f30b6fad818de746e50b', 'eae2c68eb0b1a5cc8bd3bec43918ac72', 'Choose the best replacement for a word or phrase in this sentence.

Carnatic music is usually performed by a small troupe of actors, consisting of a principal performer, a melodic accompaniment, and a rhythm accompaniment.'),
('ecbaea9638765324fe6876df49015b7e1b68e31e', 'ddde4bee41993f3ac5d68b39b618d8ee', 'Choose the best replacement for a word or phrase in this sentence.

Experts acknowledged that some counterfeiting of document techniques are virtually impossible to detect.'),
('e4e83b6eb2a01782c9238f53df52b19a88d71878', '8d8d1bdecf7a34f997720caf0e93907d', 'Choose the best replacement for a word or phrase in this sentence.

Her thinning grey hair was hanging on her bony forehead.'),
('68cf4648c5d714dfd386dc727744d29ce69b888a', 'd32111253b4110f5b8ed1ca0274247a8', 'Choose the best replacement for a word or phrase in this sentence.

An intense wish to learn something keeps the nerves active.'),
('bc2c5843e5504407cef0e105b3fadd64b1fa461e', '0d7d18b20376c02fc96e55cc026553c1', 'Choose the best replacement for the part that needs improving.

If he runs, he (get) there in time.'),
('4d6461a597fc1bec27e78970fed15ae7d9079d37', 'fd56d8fb7810271e3fa90e649f93bd52', 'Choose the best replacement for the part that needs improving.

Ashoka was the greatest than __all the Mauryan Emperors__ .'),
('cef40b122804861bddebe673cb9d170c97e7d425', 'bf8a2983f27adfb32135b13f4a409286', 'Choose the best replacement for a word or phrase in this sentence.

I picked up my little clock and it began to dance gracefully.'),
('7c345e42a7c077305377dbf556fa9558810c6e7f', 'ab7269dc8908e1689aa663829484f603', 'Choose the best replacement for the part that needs improving.

RN Right’s literary works helped redefine discussions __in race relations in America__ in the mid-20th century.'),
('48efa5f8be5e949b23367eca88488eb60707b990', '1fc3e7391eca96bb942c065969e84c73', 'Choose the best replacement for a word or phrase in this sentence.

Verity is a good virtue for human life.'),
('fdf8d33a8ffc0e7bf49707efe679c9b31b3d57d5', '4dd8e386ad51ed133ee3b00d965cd0ea', 'Choose the best replacement for a word or phrase in this sentence.

You can be sentenced for trespassing on someone else’s property'),
('6b766db061671ab1a0738035d3192f9a331fd2cc', 'bb1b72233264b178122a1d9d4c87b586', 'Choose the best replacement for a word or phrase in this sentence.

The sudden declaration of war between two countries led to a disarray.'),
('cc98b90f7d7fe307268fe005a70f7655fd26c25b', '4522f0fda702256d34f26a3084199178', 'Choose the best replacement for a word or phrase in this sentence.

Greta Thunberg’s tirade against environmental degeneration shocked the world leaders.'),
('8ab6d28f04c150419bc1a4ba97c200957ee0f773', '195b5b7007dba5a980e6da5e47efa55a', 'Choose the best replacement for a word or phrase in this sentence.

The novel highlights the place of the endangered species in the rainforest.'),
('61ed46e36d645a85cda92b3a9f1b5405bb1e5141', '52498cb9a7c0a5dc9518f1b66064ba40', 'Choose the best replacement for a word or phrase in this sentence.

In the winter season, the poor woman needed a refuge where she could live freely and independently.'),
('0e29e530dac054074f13ac988e2347c0619c359a', '27b7da27fd0c428f1e6622d63f1bf4cf', 'Choose the best replacement for a word or phrase in this sentence.

The revolt of the labourers will be considered as an epoch in the world history.'),
('c391b245196dea8db62471ca92beb8e6f86f8b00', '41b511dfec7cf757b2f4994d55ed3185', 'Choose the best replacement for a word or phrase in this sentence.

A newer, more effective computer system was installed in place of the obsolete one.'),
('acfded1ae8ec3f2f5367ef71959cee8d7872589e', 'e9b76da07a3fa628feef73de899511fc', 'Choose the best replacement for a word or phrase in this sentence.

The crux of the study has been delineated by the researcher.'),
('984fd62bf56fb8e953b2ada396c4459c4ad5d7a7', '1e397345a2545eef3ca8733fda40aa9b', 'Choose the best replacement for a word or phrase in this sentence.

It is my custom to get up early in the morning.'),
('4e45b43062f85ddacfab25c1807f49be2d2fc5ff', 'e077858093e9c69bcccd43cbc5425f53', 'Choose the best replacement for a word or phrase in this sentence.

There was enough room in the spacious flat for all of our furniture.'),
('44f46bb061d9ba6a85a27826e0d7be005608fdf8', '8b4e15a6095f5663da8a5ea42dc0630d', 'Choose the best replacement for the part that needs improving.

Things that do not come from the ground not safe to compost.'),
('8fa66d77bbad78b88c5e53597c021b9340614ecd', 'ab7090ebcbf9ec9b53fc673552cfa3c8', 'Choose the best replacement for the part that needs improving.

UNICEF builds partnerships across the __global community on accelerate__ gender equality.'),
('3653167e7a8b83f8e94803ef0121ccb2ee7990a8', '370ed952bca0f76f014763ee7ccf9ff6', 'Choose the best replacement for a word or phrase in this sentence.

__Allusive handwriting__ creates a poor impression.'),
('5601e44cecc203811bde90229c742d58460545e5', 'e180633c74f6f183a8310a44079acf2d', 'Choose the best replacement for the part that needs improving.

The housing loan taken __by Ramesh effected__ his daily expenses adversely.'),
('3902769bd80d6efea620face5a48af64df1f64b7', '302646ec6ff306115cdc3a5c6e270462', 'Choose the best replacement for the part that needs improving.

We shall rehearse thrice before the final performance __at least we make errors__ in the dialogues.'),
('e070cd0a84aabb63280fbfbf10141cb76e29a96e', 'f8fc9b4349d77e2edefcd6f5686c97ee', 'Choose the best replacement for the part that needs improving.

This newly arisen evidence could have proved to finally put the culprit behind bars.'),
('4e1cda4c9b2dbd943d1a74c77d67087f0197a2ba', 'b06b11045345ad64dda778f9e00d95e7', 'Choose the best replacement for the part that needs improving.

__There was some__ drawing-pins in my desk.'),
('4720731572e2c47f81f5493332cc2fc4f0965af5', 'fcb4cc37874e61e4e9184204d740bd95', 'Choose the best replacement for the part that needs improving.

The common masses have waited for three hours to meet the king in the royal court.'),
('69ba601eb720866f3f651b4de1a9ca5f846252ab', 'bd8ccc5b1ca18015b0c69390c565d214', 'Choose the best replacement for the part that needs improving.

Had you been to Dubai, I would also go with you.'),
('c1478fc74aebd8fb2e7b88eeb70b8603cbca08c2', '36c401bc462cf371395520d86890c1b0', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

It has been found that the trees __are being destroyed__ by a moth.'),
('58ce165225962eb09c9b6d4f2c20ec5d79455f92', '5e5d20f678564afa9879b1a4cbc84357', 'Choose the best replacement for the part that needs improving.

No sooner did we reach at the party __that it began to rain__.'),
('b6a7dba210bf0730433daa46a32921c952a9bff2', '5fbf8dd78f69c2da40b76b9b6ea50078', 'Choose the best replacement for the part that needs improving.

The interdisciplinary approach utilised in this study __facilitates comprehensive understanding__ of the complex phenomenon under investigation.'),
('6218c4e7572c5f5eb14fcb704974d9dd96876a9c', '22dbe8c24b5d77d6d7a74e7c91ad060f', 'Choose the best way to write this.

He passed away in the year 1950 at 10 a.m. on 13 July.'),
('df5a243d6370e451d6736d742a28a8d75533a6c2', '02ea4ba0989eabe0ed11bec27def03a5', 'Choose the best replacement for the part that needs improving.

I was in Oman around two months.'),
('737b55c58315b78335c86e11f6ba7429af9de3cc', '3007c3af24e51fcb088191d606f902de', 'Choose the best replacement for a word or phrase in this sentence.

The meeting closed with a vote of thanks.'),
('c7f92c6ec643a814dc4b7cdb8297f38a9d545189', 'd6dc37703b506e85e8a6628fd7bdbe8a', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

The film was made in Botswana, whose wildlife parks is larger to those in Kenya.'),
('6b7e3161843ded973406fc3a148aad665d27f8d3', '7d99f2431eddf770e74b7757525d65fd', 'Choose the best replacement for a word or phrase in this sentence.

Do not __later about__ the street.'),
('48f2d6c183f62fc46eb91dcbbd2438df561cc67c', 'dc304f16a2bf488b080bc8a1aa166524', 'Choose the best way to write this.

I prefer walking than riding.'),
('35146532f019c34b6df9e738b7a8fc3db36c8009', '06854a99e47225a82bcde31196ac46b6', 'Choose the best replacement for the part that needs improving.

Youth is the time when __the seeds of character is sown__.'),
('e1d010ac2d48ea64a14e322ec2fbc54b32cd8023', '0f0502aae6c182f0880bee41d5ad24e4', 'Find the part of the sentence that has an error.

The culprit had been shot from the back by the police inspector.'),
('10745faf700bd245f03188cc5fa303765c4fbd92', 'a9607f502d8d258c9c8e4a23834b2a2b', 'Choose the best replacement for a word or phrase in this sentence.

The author’s writing style is characterised by its __poetic language__.'),
('efd6934bad224e9efa65a1e3efb2eb21310e5800', 'b7ac20d7623a35c646fc57ce43f81b73', 'Choose the best replacement for a word or phrase in this sentence.

My friend vanished when the goons came to fight with me.'),
('6f31f99fb1adf582a23cd8e4735184d9a3bc3da7', '2149ec0c8e2f3cbac0dc153793663f1e', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution”.

__If I was very rich__, I would spend all my time and money for the poor.'),
('bfc4fdf41442e7745c9a99db2838a8bf2aa65dd3', 'ae427321096c734aef5272eb49df6257', 'Choose the best replacement for a word or phrase in this sentence.

Last night, I failed to sleep because of some familiar issues that couldn''t be avoided.'),
('3b3dff7f144c93cf08be58e77a0f22cd02820a04', '038b4bcedd80c6d07ecc1d614621ee89', 'Choose the best way to write this.

This lesser known heritage building is so beautiful as the Red Fort.'),
('76de0fe2d1fc42e0274ce06008118d3211eb9f11', '957436232dc6941954dc0e842eb895f6', 'Choose the best replacement for the part that needs improving.

The film received critical acclaim for being a more innovative movie of the year.'),
('405f9e6a3d213de14bf22a8f8ae1e62a67f88c51', '73f8f5b9e5aa1f6c16f9ffdd8a00c2a5', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

I will definitely __return your notes at__ Saturday evening.'),
('2d5579260ff146c41f1998dc2b3a14814e588e1f', '160949fa160544714c311c3e8579d82d', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement”.

My sister resembles to my mother a lot in looks and in temperament.'),
('abcc6469277aebadd64d24d544aa5905397959b5', '9a3f83e93e4eda18d4f3c56eb189be37', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Effective communication is a skill that __can significant enhance__ your personal and professional life.'),
('ae7799d331255987eedefaf11846d29ba9508800', '9204335e8bd62d1742fb9677bfa40d6e', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Tomorrow, they __will be take a flight__ to their dream vacation destination.'),
('f700db84f56417863dc21fab3ec90ec65f16fbfb', '97783dd47be531f0aba078684ee0851f', 'Choose the best replacement for the part that needs improving.

This is the challenge task I have ever encountered.'),
('312eaec47cb023e880f160e561c1e5becd4867be', 'c25c669e96bfc13793f7e7efa08cfd36', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No correction required”.

Ashoka was not only a great warrior but also a very wiser ruler.'),
('1a0a3e922f7f51b552c2b81ee1c46ebc5792d0d2', 'cb6166f7edaf317b36a6f7469bf7cc56', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No correction required”.

Cinema provides the __most universal__ entertainment.'),
('64f37be5e4b6dccb5d15e4c57237036b1fb977bc', '2cb36c1cbf3f0565a40d9fb117ee0ef3', 'Choose the best replacement for the part that needs improving.

He is taller and most handsome than his friend.'),
('d967ca9667dd04239d5f8398c866a84f6533ce05', 'be0f72d71eb3a3a9db50739f5a4d2293', 'Choose the best replacement for the part that needs improving.

Lots of kids (was visualised) crossing the road when the bus arrived.'),
('d384cde29340d511596335a33f24471b167ed4a8', 'c46ea01ec07685e41d6687a283c13930', 'Choose the best way to write this.

The use of chemicals, insecticides and pesticides began after the Green Revolution.'),
('8e12a4a8d8d238c33dc6bec1c1ec640e3a7027cb', '9015c4e72918e98e6eb21a177d3ea843', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution”.

He is faster than smarter.'),
('02d97abe15e6041e25858552664e9215757ea4e9', '030c692c79ab9b40da327922523dfbce', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

The Taj Mahal is one of the much popular seven wonders of the world.'),
('4032ef8a43d9127f9893bb3b3b5b67deffd55616', '9315a2206d8f0a71b8c1d55062b272d9', 'Choose the best replacement for the part that needs improving.

The village Seoni is located 113 km __away from the capital city of MP, Bhopal__.'),
('df90a5f03c6b09e0c3248539a6d7ac57ab083c1d', '129dfce9a19b1d54ae25b4799a2e7774', 'Choose the best replacement for the part that needs improving.

Kiran''s teacher was __doubtful on__ her success.'),
('0d0e4b8a92445f65aecdbf9ed7feef1136346e8e', '230769fd58a288a34a5533db1913dbba', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

Harry is the one sitting on the corner.'),
('8d79ab9f2c4e4585e98cf370f9a06b4e4943849b', '4dc314d98d791adffef65e61da2a72d7', 'Choose the best replacement for a word or phrase in this sentence.

The Board of Film Analysts vituperated the novice Indonesian film-maker and cancelled its nomination for the ''Golden Globe Award''.'),
('3202f17decc678175166e7e63e1a7439b81ec195', 'cb8fce916470567516bdcc87aae155f4', 'Choose the best replacement for the part that needs improving.

Malati has a difficult job, but she does it good.'),
('edadf8bb5cdb6686a21da23c9e0c83a0625fcced', 'c96551a10a30e1d5daf229737ff20818', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

He travelled the whole world, but found piece at home.'),
('8b3a38b56bd2b4fe8c3d85c99718ec0adb0af5f1', '244fb38a24997c8385416797b52d6d8d', 'Choose the best replacement for a word or phrase in this sentence.

Abhijeet feels extremely tired after working all day long.'),
('54f45553c2e370726dd264abf11728f8230303a1', '9247d4017aa45123156a3952a6d0c39b', 'Choose the best replacement for a word or phrase in this sentence.

Disability was viewed as God''s retribution for wickedness in the past.'),
('7a8fd69da331f73ffb0eecdc8124fa280c1bf2d5', '7a712b4175f9ec220bf8368402c97bea', 'Choose the best replacement for a word or phrase in this sentence.

Bajrang is in extreme pain in his teeth.'),
('904993c05041ab91e8e5c8fbc0768e5b9429ecf1', '2e3c2e05012c8d33f41563e2e99c9478', 'Choose the best replacement for a word or phrase in this sentence.

During the wedding ceremony, the bride seemed even quieter and more diffident than usual.'),
('ffe94aadbb4747ad7715f8dea0799fc32f44d325', 'ea5b963d44b754bf43aa675d82b53808', 'Choose the best replacement for a word or phrase in this sentence.

Navika is a superb and impressive child in her class.'),
('ed3757cbcf492fef0ef03e20fb800af3cd2efe9c', '3ffef8131152de2f68f8d5034e5d6cd1', 'Choose the best replacement for the part that needs improving.

I went to Paris regularly.'),
('bf673292784f0057d1cbac3120f44b7dd81bb4f2', 'cf83b2c8bf27b419c1097dcc9cf2d5df', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitute”.

We live in a populated country of 120 million people.'),
('d91b432a7e7b32222f4b4ff4a9c0fa117c2c4825', '0395763968905a84f38eb5134a2a320a', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution”.

Rita __will never have__ changed her job if she would have been promoted.'),
('2785f77805ff9bdd72c2f2070745ae62f5ca8ae3', 'af37d10b4459609c4862741d2f37a3ff', 'Choose the best replacement for the part that needs improving.

The intern should __take a right choice__ in choosing the right job for her.'),
('989d532902777d9006b19526e65c2b7f21d011de', 'a360a40d92040a2ed1d969c8921b597b', 'Choose the best replacement for the part that needs improving.

Old people __acquire experience__ through age.'),
('31ec1d36a24661bff8eee51702376f96500e78a0', '3aa0d28bde6bbe92a19a317b4d0896e6', 'Choose the best replacement for the part that needs improving.

Shyama does not laugh, nor she smiles.'),
('2b73b647b9d68ee5aba38784f5c8a5fd29a22b84', 'effdf9393e98f66e44a22a2aa69cc935', 'Choose the best replacement for the part that needs improving.

The MNC is about to __be bankrupt__, according to reliable sources.'),
('9af9d2a87e4c7c97d6a6d7f3a87c6fa1f5338221', '52326d360748e8b7b91b8705982eaf40', 'Choose the best replacement for the part that needs improving.

Blind by a dust storm, they fell into disorder.'),
('827b78e14a5b900ab25efd91411e7aca002af69f', 'fe607d25a435104eb89087dfa19b57a6', 'Choose the best replacement for the part that needs improving.

He was not __able to adopt himself to__ the new environment of the hostel.'),
('d9c823c21f116128f07feca70dd2df3179115ea1', 'cc31471a584759876c9370bec51aaf58', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

She paid a high price for the clothes she __brought at__ the boutique.'),
('e41cf87af712daed3d6fc3e9f64bb87c56caa435', '60cbcc9ebfb9fcbb6627ee6a83c0c54e', 'Choose the best replacement for a word or phrase in this sentence.

He became the first Indian to be invited to perform at the advantageous Maple Theatre in Canada.'),
('b46c9508c1422fb74d5eb5b3de38d581bcc5e381', 'f7a29873d2723338b7440a4ffb1e2cc8', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Subhash had just returned from work in 9 p.m.'),
('c9906e747603fdea5cfd3b713b2bd57aae700932', '569a1ab1cb98fb2e751608aecb472926', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

My son __has been sleeping__ for twelve hours at a stretch.'),
('f653f4712456ae21316bc24ffb96835a88619246', 'f34e477f91dfd4648e73f48c47dc5f84', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

The main road was entirely blocked till the time the cranes __move the damage__ vehicles.'),
('f9dd94676e3c5da49139617cec56cf765bea66ed', 'd5dddd188dbef337bab459dc48f44db6', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Both of mine child passed the examination successfully.'),
('dd36ef960222b42cf1dfc569f6ee65265e80001f', '087a643e10d8106b942ef9dfaf189f28', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Bring me the finest dress from an finest shop.'),
('4b6841f11cbd83b6054d8cda65d3dc795a8dff6c', 'c0b6cbcbb950303ecabb094f49fb349f', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

Caffeine is a diuretic that makes you urinate more often.'),
('a67a650e97ba0208d283dbcf3121fe89b00a2d65', '5ab232c854c9b690bf55215852a00918', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

Many people believe that women make better nurses because they are patient and gentle.'),
('526d138eac9c1a6eec455c1668ec3de5082a6391', '695009dadebd88103d6df6dceebce92e', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

The district __woken up to a__ thick blanket of snow this morning as the winter entered its most bitter phase.'),
('61f9fd6b60ba8a6a6a0bc1117935742359f45b00', 'aae5107dbc12e50652050b4bace3d0a0', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

His grandfather finds a tiny tiger cub in the forest and brought his home.'),
('a032eaaff2be7c5b622a56301eabb0f0ea94daa2', '35c3d5736ecb2396f19cbde99713350d', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

Rioting broke out after the government raised the fuel prices again.'),
('e21dad49bbeedf48a8093af1c9750edd617717dd', '5165100231a9c07e6296a33bb57a3a91', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

As the tree came crashing down, the monkeys __woke up from its sleep__ and ran from branch to branch.'),
('dffbdc074bcaf139353f35f3db79a2db9f581abe', 'eabd7fe18b8c18d6827b03dea2328f13', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No improvement required”.

The eggs are warm into a suitable temperature for the larvae to hatch from eggs.'),
('1552e158cbdca9232633e7921a4beb6a4e60ee75', '952d50c7eeb61160b334868b4b4e3455', 'Choose the best replacement for a word or phrase in this sentence.

All his bones could be counted because his body was totally shrivelled and wrinkled with age.'),
('27dce0371a2d3ae16cf23810c9e7fb377fe3bd5c', '3fd19c72ce292f15c9774abfc426da5e', 'Choose the best replacement for the part that needs improving. If it is already right, choose “No substitution required”.

The teacher said, “__The sun raises in the east__ every day”.'),
('a6207a7d84298040863cfdd6f5f8bc403220ec70', '33b639682f092182f09a8d99a7b7339a', 'Choose the best replacement for the part that needs improving.

Nowadays, many doctors advise __to live in the countryside__.'),
('b9bcb25e8b7be599b664880fa26135786c56a630', '495ecaac04eb23487e7c92f1640d5f16', 'Choose the best replacement for the part that needs improving.

One must care __as for family members__ as possible.'),
('ac668f07b8b495f60a865ca2e6ea2de6e62083eb', '0aaba0ff2c1bd3c78e65ee224943d448', 'Choose the best replacement for a word or phrase in this sentence.

He was bereft of hope after the tragedy struck.'),
('ca49c4a9f07796b7849f0df55fff2a7568b344e0', '2db3ccad3a9d7d724ce9d7e8b1cbdb1d', 'Choose the best replacement for a word or phrase in this sentence.

Don’t provoke Harsha, otherwise, she will give you a slap.'),
('4c262bb86830552e10491ed225e38a9724223278', '5ee4202e091bfe0b61ce02b84f3fbcd9', 'Choose the best replacement for a word or phrase in this sentence.

Upon hearing the great achievements of the historic character, he was in a state of awed admiration and respect.'),
('23e3bee31885fea51defd7c2d51bba0257f8c27b', 'c1ea58a5b117da28f54678c19ccba563', 'Arrange the parts in the right order.

A. However, the most consumed tea in the world is Indian tea.
B. Tea was originated in China by its ruler, Shennong.
C. India also has the credit of being the world''s largest producer.
D. This is because of the tropical and sub-tropical climate present here.'),
('92abbc0242239378f62b4a6b0dcc4c4d2cd41dcf', '52eb15738c2d068f720e203f720ad73a', 'Arrange the parts in the right order.

(P) the south pole of the Moon
(Q) and where no man has ever been before
(R) the Artemis mission will explore
(S) where ice has been confirmed to exist within craters'),
('a4ee200d3d935f7387968aef615b7affc1cdade6', 'ac114cc34d667eb41c095810ea5e6cb9', 'Arrange the parts in the right order.

a. Researchers from five medical centres around the country found that insomniacs were also significantly likely to have poor health, such as chest pain, arthritis, and depression, as well as difficulties doing daily duties.
b. Even temporary sleep loss can disrupt the body''s capacity to break down carbohydrates, interfere with hormones, and aggravate diabetes and high blood pressure.
c. So, make time for whatever helps you sleep, whether it''s exercise, massages, yoga, meditation, or a fragrance bath.
d. Sleep deprivation has frightening consequences for many biological processes.'),
('f8712d85f4327baec6b780b615418ac6b7002085', '2b66b69b6c7fbfdef364286bfc760603', 'Arrange the parts in the right order.

a. Peace of mind is commonly correlated with happiness, contentment, tranquility, contemplation, exercise and relaxation.
b. Thus, we all need peace of mind in our lives.
c. Peace of mind, thus, give us all these attributes.
d. One of the most important aspects of the mind is getting peace.'),
('704df0369b28e1c94516b9284bb37050611e024f', '5abe2bbdc86dfb8dc648349f02c92528', 'Arrange the parts in the right order.

The initial days / are not (P) / of my high school (Q) / to remember (R) / very good (S).'),
('94feee9e3ed0a4b64dd6a61731217d373f37aa10', '0d620b0f80c689ccfb46aa0506242049', 'Arrange the parts in the right order.

(P) the paintings of Sayed Haider Raza blended
(Q) considered as one of the
(R) foremost pioneers of Indian modern art
(S) parisian modernism with the colours of Indian Rajput art'),
('25367a68e37def88ab28138a4f8ed65892c2f925', 'f1dcc3ca42ebc7f9a20529159e0ed0ea', 'Arrange the parts in the right order.

a. Nowadays, society has become corrupted by cunning, manipulative and toxic people.
b. The responsibility should be taken by mentally strong people.
c.There lies a responsibility for others to make society a better place to live in.
d. Being robust, they can devote their time or resources to change noxious individuals.'),
('bd13cdd29ecc030676747e40cb80abf750d91e2b', 'fc06dee6063fa25179615a8546c0c6a8', 'Arrange the parts in the right order.

(O) as it was the last one of the evening 
 (P) the city bus was overcrowded 
 (Q) and this gave an opportunity 
 (R) to the pickpockets 
 (S) to try their skill'),
('c4e4d75d09a5950635704654a6e517618e59f068', 'fe3808a750be6beb816b334168858df1', 'Arrange the parts in the right order.

A. These can turn around to track stars with the rotation of Earth. 
 B. Observatories are places to study space. 
 C. They are mostly built on the mountain tops. 
 D. Telescopes are placed in the dome-shaped roof of the building.'),
('b4752e6ca8f39af49662b071149c9861f0e91989', '3960f06981262007b79dee5c6c2c5ca9', 'Arrange the parts in the right order.

P. having the opportunity of observing people’s 
 Q. we respect and appreciate their point of views 
 R. the advantage of travelling different places and 
 S. culture, custom and lifestyle, is that'),
('374620b8cf65f7af034ad400a1a699f9e76f7a41', '8fff79945904f551a93536e4430f99fc', 'Arrange the parts in the right order.

O. delicious 
 R. she 
 Q. a 
 P. baked 
 S. chocolate cake'),
('23b9e0d3eb4fbc7a0df807921a811c55a5467d80', 'f9cfa2b4090f35870a16b2acc1e66d97', 'Arrange the parts in the right order.

O: its first constitution 
 P: and soon got himself elected 
 Q: the administration of the country 
 R: general Ayub Khan took over 
 S: after Pakistan framed'),
('5a23aa5fa66343e4917541732dbf353fc2b20403', 'b8b4b47c419fff79f2c7f79b09845813', 'Arrange the parts in the right order.

A. It is also called a nuclear family. 
 B. It is good to be in a small family because there is better management of resources. 
 C. A small family is one with parents and a maximum of two children. 
 D. The advantages of a small family are numerous.'),
('064b7f14234c70c33fa6ee32282928d0989e2b78', '9de33fd956aa399b13a7203102e2b7ce', 'Arrange the parts in the right order.

Note: This is an advertisement of an ice-cream brand.
(A) That’s why Silky is deliciously different and exceptionally
versatile, natural, thick and durable ice cream.
(B) Beautifully firm, nice, silky rather than thin and watery, it stays
in shape and stands on top of fruits or pastries without soaking
in.
(C) Silky thick double ice cream has a unique, fresh taste and
texture'),
('b8d1d1645ca55db9b4177d7bb1a4eabd81bd9f1b', '190f363031337cbc8132a7734d8d4354', 'Arrange the parts in the right order.

P) willing to go
Q) is not
R) my son
S) camping'),
('b7397032a48e78e47e662d4bd652784f1915939d', '7c10f5e8cd1c3824415b529c54ae6d4a', 'Arrange the parts in the right order.

A. So I am not very sure
B. I have a driving license
C. Of myself reaching home safely
D. But no real driving experience'),
('bc20a604e3920a88ce474223f2c27cb63236a382', '32d3123c88e727c2a37f655cb5b7d4cb', 'Arrange the parts in the right order.

(P) dreams provide an escape
(Q) where reality is suspended
(R) into a world
(O) of endless possibilities'),
('aff25233a51c3a93aafcbfc2a11b97c3337277fa', '0db38f7033fcbf2bde51ccf930d5f050', 'Arrange the parts in the right order.

A: new facts and advanced
B: but my opinion is
C: he has discovered
D: unchanged
E: new arguments'),
('9f3199a016129453a80904f082f412faec33c7fb', '4dcdfc7d88b5ee9ee0363438e4e21c70', 'Arrange the parts in the right order.

A. However, their population is declining nowadays due to
noise pollution.
B. It is one of the most common birds along with the other two
species, the European starling, and the rock pigeon.
C. Their constant presence outside our homes makes it easy to
overlook them.
D. House sparrows can be found in most places with and
without houses (or other structures).'),
('392f602f9db22e73cf4cdd410e5b3a3c54b4fdb4', '9120fdafa5b39c4ad71a1b89ac8f68d3', 'Arrange the parts in the right order.

(P) society benefits from diversity
(Q) enriching cultures and
(O) by fostering understanding and empathy
(R) perspectives from around the world'),
('abfcb02e5316e5863b6fb8d49d88a977072b659d', '8ad6d9c77997e53192f57215516dcd59', 'Arrange the parts in the right order.

A. These are responsible for producing the major fuel used
across the globe.
B. The country has 100 major oil and gas fields.
C. The economy of Saudi Arabia is based on petroleum.
D. The chief oil field is Ghawar Field having an estimated 70
billion reserve resource.'),
('4553840540d58ccfea06edb0ddccb397d95439aa', '1b18a63ee0a605fd7b78cccc0637a8a7', 'Arrange the parts in the right order.

P. and has also created a wide gap between them
Q. laid too much stress on
R. teachers and students
S. online mode of education has'),
('b3a3d5062be95d4f0d6c6541e5173a3f9902b150', 'a290c50829d1f8107fc1471978908e50', 'Arrange the parts in the right order.

O. want
P. movie tonight
Q. do you
R. to watch
S. the'),
('8ebde77047a28fd2f1dd50bf5fec645855de1466', 'f191b3fffccddeb679481b1ff6a484cb', 'Arrange the parts in the right order.

P) always favours
Q) only the
R) fortune
S) bold'),
('5db6ba9b22290cc5daf41ed981e26ab3e039468a', '9e08316ea1f35d63c31e2ed31ef209ea', 'Arrange the parts in the right order.

(P) unlock their potential
(Q) empowers individuals to
(O) and shape their future
(R) the power of education'),
('19dccae0ba855f8b3c15e8762545b37a05b1b947', '46c398820aa4114edabb5e3610f99cb5', 'Arrange the parts in the right order.

P) her face
Q) I have
R) for a year
S) not seen'),
('b4d98eda1b04a7b00625550a5a5e75dc2eb593e9', '70d9fdf003f73e6b30f35d26e3d4f404', 'Arrange the parts in the right order.

A.The door of the flat was ajar.
B. The taxi stopped.
C. Mr. Satterthwaite flung himself out and raced up the stone
stairs to the second floor like a young athlete.
D. He pushed it open, and the great voice welcomed him.'),
('24fea6c1536b03ba8615d85e134457f9ca8ff222', '6ca2226164a4f7add7c5c3f21025bcc2', 'Arrange the parts in the right order.

a. It regulates the operation of all body organs and
protects the body and mind from becoming unbalanced as a
result of negative circumstances and unhealthy lifestyles.
b. It only requires frequent practice of the proper body motions
and breathing techniques.
c. The physical benefits of yoga can be enjoyed for a lifetime
without risk or injury.
d. It regulates the relationship between the body, the intellect,
and the spirit.'),
('bb603d4ed9a0fb73ce8801f57a1828034a186196', '6b891f649d140e0a215934043a3a410e', 'Arrange the parts in the right order.

A. at the same time giving happiness to the poor
B. by providing them with food, clothes, money or grain
C. festivals in India are celebrated to share happiness
D. by being in the presence of the members of the family and'),
('d3d083960cbe458bb1b3afa4538dc222bcde228b', 'ab457e25d88705d941ab14dd9b375843', 'Arrange the parts in the right order.

P) achieve success
Q) when you
R) and polite
S) stay humble'),
('fbbdea3e38a8cd0dd7b804aa9e6dfb7976ea00a3', 'f3b08e64170a8ee67f45c040241aa296', 'Arrange the parts in the right order.

P-for a
Q- exercise daily
R- one must
S- good body'),
('730682d92b0c7a8fd6fb7b5c2c51a54ba5ce5d40', 'cd29644dd573e5eaf871f61a6b94783d', 'Arrange the parts in the right order.

A. The world’s biggest radio telescope is in Puerto Rico.
B. It is called Arecibo dish.
C. It was built 40 years ago.
D. It is also 300 metres across.'),
('c43393a67563bcfe9ee3ab3af90fd4e7593d1425', '649d06e9797133b4999b94bba766dd5a', 'Arrange the parts in the right order.

A. He remembered her as she once was – an eager, glowing girl.
B. He had not seen her for nearly thirteen years.
C. Mr. Satterthwaite went to meet her.
D. And now he saw – a Frozen Lady.'),
('a86a17ec67af833960b36d8bf793facd34b3dfcc', '21753e5f4861df89378dd521755ebc2d', 'Arrange the parts in the right order.

P) once said
Q) a wise man
R) that action speaks
S) louder than words'),
('6a149e9b1be84508c9905868b20eed5045cf092d', '0829e7e8d1c131104a79fc6c24fc6644', 'Arrange the parts in the right order.

a. This figure is predicted to climb as the percentage of Americans residing in rural areas falls by an average of 1.6% annually.
b. The United Nations reports that India''s urban population is growing at a rate of 1.1 percent annually, while the country''s rural population is shrinking at a rate of 0.37 percent annually.
c. While 82% of Americans live in urban settings, only 30% of Indians do so.
d. It''s still a considerably smaller percentage of the Indian population than it is in the US that resides in urban areas,'),
('953bfc846270d8b27fa9040ef10a488d05fa1eff', 'd5b071b578422768d0d9d69064fbb154', 'Arrange the parts in the right order.

A. I have seen a great many houses in my time, little and big, new and old, built of stone and of wood, but of one house I have kept a very vivid memory.
B. It was, properly speaking, rather a cottage than a house -- a tiny cottage of one story, with three windows, looking extraordinarily like a little old hunchback woman with a cap on.
C. The cottage was lost to sight among the mulberry-trees, acacias, and poplars planted by the grandfathers and greatgrandfathers of its present occupants
D. It had white stucco walls, tiled roof, and a dilapidated chimney.'),
('7c123ee25636e01d15ef4c5229a6126a0ca794d2', 'adf93d01fc4afdc21a7aaf4c3bc00498', 'Arrange the parts in the right order.

A. She was a busy person and had no time to visit her mother.
B. It was Mothers’ Day.
C. She thought her mother would be pleased to receive the flowers.
D. A woman stopped at a flower shop to order some flowers to be sent to her mother.'),
('ae8ed499a5c7d31f683cf3f8949e5070a11170dd', 'c6e0097333cc5c8b980806ae29d673d4', 'Arrange the parts in the right order.

A. have to deal with
B. about the terrible traffic
C. on his way to work
D. Nishit begins thinking
E. he will surely'),
('8bac0c7b0efcea514cbc66e2013f54a04b924183', 'd121ec6f69f21f17b35801a86141e584', 'Arrange the parts in the right order.

A. Globally, almost 6.5 million people have died so far.
B. As I write the final chapter, we enter the third year in our battle
with COVID-19.
C. While we have the vaccine to outlive the disease, to live our
grief needs the salve of time.
D. I started writing this book in the throes of the pandemic.'),
('23c51ca49ffd2446245f225e4dfe825004f855ec', '72ac19136a4d3e30fe80d257d17abffe', 'Arrange the parts in the right order.

A. The fact that all members of the family were exposed
B. The waste of human resources and
C. To each other’s capricious minds had a debasing effect
D. On the vitality of society as a whole'),
('6af9cf753de5e40d7b753cd38e492f5ea5048bda', 'c4102c8731a5d4635bf53a93d99b685b', 'Arrange the parts in the right order.

A. As people huddled under tents and tarps, they
wondered if the festival would ever be the same again.
B. However, as the sun began to set, a massive storm cloud
rolled in, and lightning streaked across the sky.
C. The music festival was in full swing, with dozens of bands
performing on multiple stages throughout the day.
D. The organisers frantically tried to evacuate the festival-goers,
but the sudden downpour made it nearly impossible to move
through the mud-soaked fields.
E. The crowds were massive, and the energy was electric as
fans danced and sang along to their favourite songs.'),
('69b3bba1168725c078348ee20699ff32a2f4a817', '93bf748702e6b43cf01c37ac9cca69cb', 'Arrange the parts in the right order.

A. have seen a major blow
B. the last two years
C. people and lower-income countries
D. to the world''s economy and
E. were hit particularly hard'),
('bf56ef662cd3596a42c03711d90b5a5fce58ec17', '2e7883fb2abf7cadfce995fe6b94b9b8', 'Arrange the parts in the right order.

A. fan on because of
B. covered the noise
C. he slept with the
D. the heat, and that
E. of the baby crying'),
('066085a0405d0a646e57d719cdfc394269d043d6', '1dccdfd44c93c1b478b7644c08679954', 'Arrange the parts in the right order.

A. said that they are
B. hear this news
C. very sorry to
D. Catherine and David'),
('402735756426134ff53e29b99b2ca4abc50e56b2', '50bbb4ae2d1b6786106f6652325dab25', 'Arrange the parts in the right order.

A. disrupted, posing major threats to progress
B. global health systems have been
C. health services have been
D. overwhelmed and many essential
E. in fighting other deadly diseases'),
('d1f4d92f0363d7d57d8b5cca12fc8fe6417e1664', '6762ee7092e3063b25d5d6d3496ab8ae', 'Arrange the parts in the right order.

P. so they design the advertisement of products in such a way
Q . the main target consumers of food companies
R. that consumers are stimulated to buy them repeatedly
S. are children and youth of the country'),
('44e8984baec954598cc14b6acb42935561621537', 'bdb43b7e4de5068e63f3784384f94057', 'Arrange the parts in the right order.

P. due to the lofty hilly terrain, curves and cliffs
Q . the route to Badrinath
R. is one of the most arduous one
S. amidst the most scenically beautiful place on the earth'),
('c5428dc6e2e65032a6df4ccabcab015781de4d4e', 'a2e4820ef374ec84b344f641cd633495', 'Arrange the parts in the right order.

A. By conquest, rather than by economic contract
B. Other types of feudalism was the relation
C. The principal difference between Indian and
D. Between lord and vassal, established in this case'),
('25c3c8c51faaada474b2d30be889fcf7371d5141', '727a3ba300c0d5704228aa128ba86f7a', 'Arrange the parts in the right order.

A. The young lion tore through the formation and
decimated the enemy lines.
B. The enemy soldiers panicked and started killing each other.
C. It is said that he used a weapon with a hallucinating agent
that created a chimera of hundreds of Abhimanyus.
D. Seeing the rout they were facing, young Abhimanyu led a
powerful counterattack.'),
('7328ad5c2b2459617533d85b090f38afb64fc882', '2c744edd52ba6f349e9a18d33469bba0', 'Arrange the parts in the right order.

P. and the challenges faced in its
Q . the report discusses
R. the state of renewable energy
S. implementation along with potential solutions'),
('8a6a675d34141f2824b88744a84799ba78c5ae42', '5711ba1fd79f5dc6618488c24412d9fa', 'Arrange the parts in the right order.

A. Through these experiences, Sarah gained a newfound
appreciation for the beauty and complexity of the world, and
returned home with a renewed sense of purpose and passion.
B. Sarah had always dreamed of traveling the world, but she
never had the opportunity to do so until she graduated from
college.
C. Along the way, she encountered a diverse array of individuals,
each with their own unique stories and perspectives.
D. With her degree in hand, she set off on a backpacking
adventure across Europe, eager to explore new cultures and
meet new people.'),
('64d59d33bfafc6f4424e27e5ca5ee1a03413e21e', 'e3549fc05e473fa2b162184dda35cb81', 'Arrange the parts in the right order.

A. to simplify filling taxes
B. to a single flat rate
C. the current five rates
D. by narrowing
E. Forbes wanted'),
('511a16bc18bb5ed98310ea4e7103eff4fb61da8c', '540e7b7c417dc1ec300a9a8aa4e2f70b', 'Arrange the parts in the right order.

A. Electronic waste is a huge challenge to the world
today.
B. But the unrequired purchase by consumers cannot be halted.
C. However, an awareness on reduce and reuse can be of great
help.
D. Recycling industries are working hard to reduce the burden of
waste.'),
('85fe77830c9ebdd6ce6ae778e8b598086f019da3', 'cdcd2c463297143db2160aa886a65f51', 'Arrange the parts in the right order.

A. He repeated the experiment, increasing the amount until he had weighed up to a thousand pounds.
B. During the spring of 1717, the iron foundries in a remote district were often visited by a thin, middle-aged man with a notebook.
C. Three cauldrons were next prepared under his directions.
D. He would weigh out two pounds of iron, have them heated till they were red-hot and then weigh them again.'),
('3afdbcec04900b2fadbbfe4d3bd34d16e4aa7eda', 'f6713177020fd36bed9c2466146274ba', 'Arrange the parts in the right order.

A. The outcome is much more likely to be favourable if there is substantial international aid than if there is not.
B. Many of the underdeveloped countries will promote the growth of their economies in one way or the other, no matter whether they receive substantial outside aid in the process or not.
C. By substantial aid I mean not only large amounts of technical assistance but also of capital.
D. The character of that development, however, is likely to be strongly influenced by the types of and amounts of aid available.'),
('236b19ca04798a05318eac61282cfa6f9576920c', '6798a11f686d9ab36724224ca6b9031a', 'Arrange the parts in the right order.

A. Swarms have wreaked havoc on crops and caused famines and mass migrations.
B. Since prehistoric times, locusts have caused plagues.
C. Traditional methods of control rely on the use of pesticides from the ground or the air, although biological control approaches are also making great strides.
D. Changes in agricultural practices and improved observation of areas where swarms tend to form have lately allowed control measures to be implemented at an earlier stage.'),
('ae41047df295334682277abff99179a406d7aecb', '7f0a7f29d5dacbf51554bc079fd084e6', 'Arrange the parts in the right order.

A. She dashed from one side to the other, taking care not to destroy the lovely flowers in the garden.
B. Karen took a stroll in a lovely garden full of tulips and butterflies.
C. She discovered a swing constructed of tree branches behind a large bush.
D. Karen went onto the swing without hesitation and began swinging, causing the wind to dishevel her hair.
E. The small girl adored the outdoors and relished the breeze blowing through her hair.'),
('11a2a02790040a1547ea5f0189ac4321b5a83d80', 'f700aa2dd1af811be65aca17f682cf51', 'Arrange the parts in the right order.

A. According to him, Rupees 75 lakhs has been spent to make the gymnasium fully equipped with state-of-the-art fitness machines.
B. The Honorable Commissioner of Police inaugurated the Gymnasium and Swimming pool and appended the management for their efforts in providing such amenities to students.
C. A new indoor gymnasium and swimming pool was inaugurated at APJ International School, Goa.
D. Mr. Mercia, the Principal of the school familiarised the guests about the cost incurred and the various facilities available.'),
('891fa6336a2e83c52d2490e86ad9b0f29ff03c8f', 'c5e492d378f3653c08114d22d7c200e2', 'Arrange the parts in the right order.

A. The 1995 World Summit for Social Development had also emphasised the pivotal role of women in eradicating poverty and mending the social fabric.
B. Women are rational in approach, careful in handling situations and want to do things as best as possible.
C. The Fourth World Conference of Women held in Beijing in September 1995 had emphasised that no enduring solution of society''s most threatening social, economic and political problems could be found without the participation and empowerment of the women.
D. Today''s woman is a highly self-directed person, alive to the sense of her dignity and the importance of her functions in the private domestic domain and the public domain of the world of work.'),
('1622bfe7b7a614e311925a3c2cb88f0388ed9bda', '7a1ec21e4d6739d515d7e8585bbec026', 'Arrange the parts into a correct sentence.

The ashrams / used / were / the centres / of / knowledge and learning / as'),
('b82f7de371ede4a38d70130e8af9281056fcecd9', 'fee0b6647924af540a0e5b3c9d0f731b', 'Arrange the parts in the right order.

P. fish, or other potential food item that happen
Q. to be floating by with stinging cells called nematocysts
R. at night and capture tiny organisms like zooplankton, small
S. corals are predators and they extend their tentacles'),
('bac282242525040366e0b0adcd396826617bbe52', '62f8204118bd0f8e0fdc5ca495d70d1d', 'Arrange the parts in the right order.

A. Fort Hare was more than that: it was a beacon for
African scholars from all over Southern Central and Eastern
Africa.
B. Until 1960, the University College of Fort Hare, in the
municipality of Alice, about twenty miles due east from
Healdtown, was the only residential center of higher education
for blacks in South Africa.
C. For young black South Africans like myself, it was Oxford and
Cambridge, Harvard and Yale, all rolled into one.
D. The regent was anxious for me to attend Fort Hare and I was
gratified to be accepted there. I felt that I was being groomed for
success in the world.'),
('be4ca9663a9634c09b7fa42801db5433e1552515', 'afa285e46c5451bff824750ae7282c85', 'Arrange the parts in the right order.

A. Such problems include difficulty in implementing
decisions, providing social security to everyone and ensuring
employment.
B. This is because almost all countries face problems related to
their population.
C. The most crucial aspect of the problem is population
pressure.
D. The population explosion is an important issue these days.'),
('be78ea73adeef1c0c92323860d7df06b88f4867b', '435bc318ebe0b2a8da7cef2bd92b3b6e', 'Arrange the parts into a correct sentence.

A great transition / marked / the 20th century / for
mankind'),
('8a9e4f38872c536ee5b05734c5907cc52e6d4be4', '2c21731015f3e5233faa0e7c5da65ce4', 'Arrange the parts in the right order.

A. Omnivores get energy and nutrients from plant and animal materials by digesting carbs, protein, fat and fibre and metabolising the nutrients and energy of the sources ingested.
B. The many diverse animals categorised as omnivores may be divided into sub- categories based on their dietary habits.
C. An omnivore is an animal that can feed and thrive on both, plant and animal substances.
D. They also have the capacity to integrate food sources like algae, fungus and bacteria into their diet.'),
('26606015859d2d4bb6d56b11b6cf076f234bbd88', '4517cdae3e697c444be55738707003bf', 'Arrange the parts in the right order.

A. Thus, Daphne cannot resist the opportunity to scold them about their behaviour.
B. The children have been annoying each other just before the meal starts.
C. Daphne''s family mealtimes are usually tense because this is a time when conflicts in the family surface.
D. Also, they are rude about the food she has cooked, and Daphne gets upset by this.'),
('e948995fb44ad7e3c6ecde5988f03e5830be31cf', '058d6c39223d17472dca9a331dedcd3c', 'Arrange the parts in the right order.

A. Schools are closed for the Christmas and winter break at this time of the year.
B. Christmas and New Year are the time of the year to celebrate.
C. All over the city, winter carnivals and Christmas bazaars lend fun and warmth in the cold.
D. For the second time in a row, we are likely to see restrained celebrations for fear of the pandemic raising its ugly head again.
(a) BADC (b) BACD (c) ABCD (d) BCDA'),
('9b6ec5600ff6e6cdf804ad0c3720090247cd41fe', '6299f81d270c63d978daee7a6da7363d', 'Arrange the parts in the right order.

A. Most of these superpowers are not rich in natural resource and have faced political turmoil.
B. Human capital ultimately makes the difference, both, in an enterprise and a nation.
C. The new economic superpowers of today amply testify this thesis.
D. Yet, they have achieved economic affluence in a relatively short period.
(a) BCDA (b) ADBC (c) ACDB (d) BCAD'),
('49ebcaa1e67954aab254f81dabace4471dd87eb1', 'f512b4e8a0ccd59023e0204170e22c35', 'Arrange the parts in the right order.

A. At length the olive tree''s branches broke with the snow''s weight, at once despoiling it of its beauty and killing the tree.
B. A shower of snow fell upon them and, finding the olive full of foliage, it settled upon its branches.
C. Finding the fig tree without leaves, the snow fell through the branches to the ground and did not injure it at all.
D. The olive tree ridiculed the fig tree because, while she was green all the year round, the fig tree changed its leaves with the seasons.
(a) DBAC (b) ABCD (c) ACBD (d) DACB'),
('5c22b867656f44271679f050cc4e86346077866f', '02aacfb822cb95bada587d16f450711f', 'Arrange the parts in the right order.

A. According to his hypothesis, now known as the neuron theory, each nerve cell communicates with others through contiguity rather than continuity.
B. The watershed of all studies of the nervous system was an observation made in 1889 by Spanish scientist Santiago Ramón y Cajal.
C. It has since been proved that Cajal’s theory is not Universally true, but his central idea has remained an accurate guiding principle for all further study.
D. That is, communication between adjacent but separate cells must take place across the space and barriers separating them.
(a) BCDA (b) ADCB (c) BADC (d) CDAB'),
('a3025b5c3419d068d79b56d644f58797a044ff18', '1c6101f04d9c8a325818c91d3914559c', 'Arrange the parts in the right order.

A. Understanding a printed text comes from the interaction between printed words and one’s prior knowledge of the world.
B. Comprehension is the ability or process of understanding something that is spoken or written.
C. Listening comprehension, however, involves multiple processes in understanding and making sense of spoken language.
D. In active reading, readers think about their reading, and make connections and inferences.
(a) BDCA (b) BADC (c) DACB (d) ADBC'),
('e2eb47ab7901e2eb585b8c3d13b15cb6e9021768', '2427f2cd0d753b23ac5dcbb848e6a971', 'Arrange the parts in the right order.

A. Due to this tilt as the Earth wobbles around the Sun, different points of the Earth receive more or less sunlight.
B. Furthermore, we also wouldn’t have solstices or equinoxes.
C. We know that seasons are caused by the Earth having a slight tilt on its axis.
D. If the Sun just shone directly on the Equator all year long, we would be left without seasons.'),
('1460a1eef449c827e0bc8848f7f5ba26225b885f', '45492d2cf8f71ee5d2f24c4cc234bc5b', 'Arrange the parts in the right order.

A. He told his friends that his difficulties were a sign of God’s confidence in him.
B. A businessman remained cheerful even though he suffered one catastrophe after another.
C. Therefore, when he was serving in the armed forces too, his senior officer had chosen him for dangerous missions because he knew he could be trusted.
D. First, his son had a serious accident and then he had huge losses in his business, but he was not perturbed.'),
('e7cd6c0d3505d2795c1e64f7748c24484099a33d', '2d19d1505357126154a29637d7406117', 'Arrange the parts in the right order.

A. Wasserkopf returns to his school and asks for a refund of his tuition fee.
B. ‘Refund’ by Karinthy is a hilarious play about a student named Wasserkopf.
C. However, the situation changes when the Mathematic teacher asks him to calculate the total amount.
D. He further declares that he had learnt nothing at school in all the years.'),
('8876ca291167955b4eced7e3ee006a74efed0e7c', '586b971096480b5f18919b16afb8f338', 'Arrange the parts in the right order.

A. The mountaineers set up a camp at a height of 15000 feet.
B. Then they started climbing.
C. They struggled up a steep slope and stopped at a height of 20000 feet.
D. There they stayed for a week to get accustomed to the climate.'),
('24715d0eb221869443b87a775f8150b78962a6fb', '30d2e3b3857e087bfafdeced7acfd7b2', 'Arrange the parts in the right order.

A. It was a wonderful, almost awful sight – in place of the hayfield was a lake with waves on it.
B. At seven next morning I awoke and rushed to the window.
C. As I went to sleep I reflected that the rain must be filling the dam.
D. That afternoon rain fell in torrents, and continued all evening and night.'),
('210fc9c41d464de05b7ae080cd35a761f7aa5a5c', '7859d9ddcf2e560e587661d003f92469', 'Arrange the parts in the right order.

A. Combining Vitamins A, C and D3 with Zinc and Probiotics gives a good flu-fighting remedy.
B. Vitamin C plays a vital role in maintaining the body’s natural defence.
C. It also supports a healthy immune system.
D. People with low vitamin C are at a much greater risk of getting infections.'),
('5fad550281ebd8ff393b6b80da71ca18ee7921ce', 'e359814643411269af46fee109b84a40', 'Arrange the parts in the right order.

A. It was known as Lolark Ghat earlier and was renamed in honour of the saint.
B. In 1941, industrialist B.D. Birla undertook the renovation of the ghat.
C. Among the seven ghats that are associated with his life, the Tulsi Ghat is most special.
D. The glorious city of Kashi, famous for its ghats along the Ganges river, is where the 17th century saint-poet, Tulsidas, lived.'),
('19830aa1c835bdf184bb3520424cfc1b427f5c6b', '92276559ef6d181d7691f3ed9a000193', 'Arrange the parts in the right order.

A. Saranda forests, in Singhbhum, are a huge catchment for rivers and streams in this state.
B. If these forests are opened up for mining purposes the remaining rivers and streams will dry up.
C. The state of Jharkhand faces water scarcity every summer.
D. These forests are India''s largest contiguous Sal forests and the current plan says mining should not be allowed in the dense forest as rivers are drying up.'),
('612f3069d0fe440072bfafc2572a65bd56a7499e', '71fc49e35370d516ae773a3c6d8edc9f', 'Arrange the parts in the right order.

A. He would be accompanied by fifty or sixty torchbearers.
B. When dawn broke the Emperor would alight, say his prayers and return by 8 a.m.
C. They would all head towards the river Jamuna.
D. During the winter months the Badshah Bahadur Shah Jafar would set off on his horse at 3 a.m.'),
('38ffa58b05643d5cd65de342d8d2b60dc9bd89e7', '5951a18c688e200d09299173d9a99b9f', 'Arrange the parts in the right order.

A. Upon returning from his travels, he was forced to live in a house where his large family lived.
B. Vaikom Muhammad Basheer was a Malayalam fiction writer from Vaikom in Kerela.
C. The household was always noisy and full of chaos, no place for a writer surely!
D. Apart from family members, myriads of domestic animals also treated the house as their own.'),
('69fd4228a48b915d97923e65f3d2b6ba383c4e70', '97e5d53dc5eec1a9a2a3a1782793fdc3', 'Arrange the parts in the right order.

A. There are many gadgets that are operated by a remote control and contain a silicon chip.
B. This produces an infra-red beam, made up of electromagnetic waves.
C. When a button is pressed on the remote control, the chip sets off an electromagnetic vibration.
D. The beam carries a coded signal for operating the systems.'),
('011be058a94015dfc69184ec6ff336f0b0ab5afe', 'cde4a0316f94c5e42ddc0ddf9b4522b5', 'Choose the best replacement for a word or phrase in this sentence.

The clamour distracted the priest and made him angry'),
('5e295515df7071759813b5ae7fc65dec961ade0b', 'eb21db49e647a682d5143b75a2737a4a', 'Choose the best replacement for a word or phrase in this sentence.

“extant are also Books 21 to 45” here the word ‘extant’ means'),
('3276831ac6e199c2d502a690f186bf8ac6d1773b', '0f52e4f7893125e3602f81508e0342ee', 'Choose the best replacement for a word or phrase in this sentence.

Almost immediately, they heard the high shrill piercing cry of tires on the side road.'),
('883f26a9da72f118449ee9dd9bd10d36cf6a464d', 'bb8cf5db97b15202e28b8b325e2a497a', 'Choose the best replacement for a word or phrase in this sentence.

The workers received a sum for the services they rendered.'),
('05dcaadeeab6911b54aac2d07b2a8ffe525b6c61', '4bf7b47e8f1cfec3b09444d9f8719942', 'Choose the best replacement for a word or phrase in this sentence.

Foul smell will come if the food is not fresh.'),
('e9ab79a12fce561017e8596c5e728f72bd0e9b3b', '8b06099b76342199a44907e7dac9cca2', 'Choose the best replacement for a word or phrase in this sentence.

My father always tells amusing and true stories from his childhood at bedtime.'),
('3d8b05d292cbc5249b08d3f2ae1ef3a9fe89ed18', '35eb61f62dc6ce08fefe856763bbdd33', 'Choose the best replacement for a word or phrase in this sentence.

Humour that describes the weaknesses of the other person is itself a crime among peer groups.'),
('1ef8cc05781a13e86770edc1b31956c1c72101e8', '8d1cb7525bbba5d8e3b1cf00217c07b4', 'Choose the word that fits this description.

Much more than usual or expected'),
('55bcff5efb6d957c4c5487e07ca3c3eb8600dfe0', 'b8dfc5a09f3e337a058a44b07cde5e31', 'Choose the best replacement for a word or phrase in this sentence.

In industries, it is very common to observe that people show undue favour to one’s own relative during the hiring process.'),
('57a6d368119339761641d3de68814993f109693e', '346727af5c92142697d9792705d2f7ff', 'Choose the word that fits this description.

An utter state of confusion'),
('a24f462ab88385018c702132acc75c9e2ed9da82', '9d594b2d25bc3be39765e67bcd9082ee', 'Choose the best replacement for a word or phrase in this sentence.

A continuing unpleasant situation, created when one problem causes another problem that then makes the first problem worse'),
('c716df1838eb279269d3cfe6fcddbf27a3d9b88b', '415ac7d6ac0a85ed9848a0ad68fb810d', 'Choose the best replacement for a word or phrase in this sentence.

We, as human beings, have a tendency of believing in the things that can be seen and touched.'),
('fe8f5e2d159bc3202b760305bb9a7d4c668ec2d7', '56f395406cc8f68f828453abcb523b14', 'Choose the best replacement for a word or phrase in this sentence.

To go through an area making a lot of noise and causing damage'),
('ced0f1b904f19dbec8f0b6ce58da86b804b757ff', '85209a0d164b5d80de08fd50f1e869fa', 'Choose the best replacement for a word or phrase in this sentence.

The ship launched out on a journey by water or sea of discovery.'),
('adf511f6714dcc52022b35a320c087f7caf45cbe', '0dbad22abdab38c366981aba4a133861', 'Choose the best replacement for a word or phrase in this sentence.

The line, ''Round the rugged rocks the ragged rascal ran'' uses the repetition of usually initial consonant sounds in two or more neighbouring words or syllables.'),
('93886c07741794f2b76f948f475501c5894b279b', 'b1e8beca888d56c4e948d7ee3a5a9bf9', 'Choose the best replacement for a word or phrase in this sentence.

The soldier struck the enemy with the short sword fixed onto the end of the gun.'),
('b7050b5dc671a6b3239ce750ca66c965a3294c8b', 'b78147fa5e07bd0372bceb46594bfa62', 'Choose the best replacement for a word or phrase in this sentence.

These glass windows are so old and one can''t even see through them, they need to be replaced.'),
('9f9926e4630f40bce53a79646a161cfef4336650', 'ca33c924d1ec9ee25d3c9ddd15a91261', 'Choose the word that fits this description.

A society or company provides these convenient features'),
('6726f3064d7b4675870143adcdd8edd926cf88ac', '916f49b7b43bc8feac3c0328543346ba', 'Choose the word that fits this description.

A deal of agreement done in a company or firm.'),
('4c03638f378e11fc2f21f4a0460fcc0218dda133', 'e9647d75e73ffaef9f82f4656bdf4fde', 'Choose the word that fits this description.

Weak and cowardly'),
('19e754c32cd9f1f3d7e983526e0117936179af87', '86ca2526ef16a5ef3ff51b2cef5870ca', 'Choose the best replacement for a word or phrase in this sentence.

He was promoted to a higher position in the first year due to his careful nature and hard-working efforts.'),
('8420ff894fd81d3c1f78e22d044c943c45cba176', '163594e21332232acf2fb1f802f4f427', 'Choose the best replacement for a word or phrase in this sentence.

Rajan''s caused extremely painful headaches.'),
('8008f8453b48df82ff5881ba60adaa68a2d4dbfd', '8cc28788ff7dd713568e15f11c3d873f', 'Choose the best replacement for a word or phrase in this sentence.

There was a huge fire for celebration on the occasion of Diwali.'),
('a3d16283d0d8624d3f13bbb1551a0550ef1b65df', 'fcf34d078f15e698df03f8748b675400', 'Choose the word that fits this description.

Vivacious and enthusiastic'),
('26b6225eb4b70f484ff7b88a53d2f50f0882087d', 'cfaf5884c15f81b9939c3344ed66a4ef', 'Choose the best replacement for a word or phrase in this sentence.

Ratul’s capability of being able to speak two languages is apt for this post.'),
('4ff51d53fd62790dbd77365f5f64e0e80de2e4c3', '5ce1611f5176417f515a6fb811f8b2ec', 'Choose the word that fits this description.

To move into or through something'),
('3095570d9e3f7e45f1d8a230dcf9232104144389', 'bb9ad93e423ccea43ed64f500a7b0971', 'Choose the best replacement for a word or phrase in this sentence.

She was engaged to be married to him.'),
('d80379ad55270f2c37e07f4d6c77ec6a8444ae84', '60da1c489d31c8fa8bfd79eb08da756a', 'Choose the best replacement for a word or phrase in this sentence.

Hundreds of people were removed from a place by the government recently due to a war-like situation.'),
('1e2b282155dbe3df192141f66e52f164d68ce179', '81dc80c82bafa32fee9e7ef1942bdd7a', 'Choose the best replacement for a word or phrase in this sentence.

Pandemics have often been caused by a disease that spreads by physical touch or contact.'),
('d086d4823b0712c901c99292426a847232d8bf62', 'ecf85b38caf2a2976124feddc7014bfb', 'Choose the best replacement for a word or phrase in this sentence.

The traffic sergeant proved through the test that Raj was under the influence of drugs and alcohol.'),
('91eb236f62d549998557dc4284622a53ecd49671', '7395108033cbf135ec31556bfa137770', 'Choose the word that fits this description.

A group of ants'),
('f4192ecc55ec9159f2fac9e9cf0547687c961f40', '66fa4b50d3f5274f7328b07220bb8947', 'Choose the word that fits this description.

Disappointed and annoyed about something'),
('7712c2226b5802f94b0c55af59056e4e348ad255', '99261bffcec064ac9be15449787a0148', 'Choose the word that fits this description.

Repetition of an initial sound in two or more words of a line'),
('5889f91beef5d9c81749c4759fdfac53e4cf1cf7', '5d3d828d2a4f26c1bdb9b94d4924ee22', 'Choose the best replacement for a word or phrase in this sentence.

To restart his cash-strapped company he decided to apply for a bank loan.'),
('e7fa9bf8dc1a0a2f9466885cbaf6c6f65ebd03e0', '95bf374bcea0c57e9fbccd4b0e60ed36', 'Choose the correct spelling of the wrong word in the sentence.

The teacher assessed the student’s flyer for writing.'),
('6d65d20041a5c3afef2890fd1765a4fa937779cc', '356beda4922a3de9073e77d778c657cf', 'Choose the correct spelling of the wrong word in the sentence.

He has to be conscious of his public manners as he is a decendent of a reputed family in this region.'),
('f5873732b2d4b1182e5ea3636faba41700507164', 'dbd54aea260f25be3c5a61f274fbfe95', 'Choose the correct spelling of the wrong word in the sentence.

I was upstaires when somebody rang the doorbell.'),
('f91f99a011935251267aa8ca9a4bfd62c45053a8', '6491a090565193affdf331871b041328', 'Choose the correct spelling of the wrong word in the sentence.

His acquiantance with the author led to many fruitful collaborations.'),
('2f27390d61a8e79b5c11894a502edc8e517c0b7c', '786fa73010c6c7fdc5679146c1701368', 'Choose the correct spelling of the wrong word in the sentence.

The government has ordered for the maintainance of the roads.'),
('3a35688dc08c566d0e0862e7129d2d4f45e3c120', 'b4f629eb1d104db03a2d27ec1b8106c2', 'Find the word in the sentence that is spelt incorrectly.

Economics began with growth and removel of poverty as its grand theme'),
('cff651d864688126eb606de0b684216abb9218c4', 'd14265eb6a72d7b23f451ccce17f8d62', 'Find the word in the sentence that is spelt incorrectly.

Fundamentels of every subject need to be learnt on priority basis.'),
('68a5dc0590c51dae62e8abd59aedd39c40aa85aa', 'd9369c8dbfe044de136f20cd77dbf9a9', 'Choose the correct spelling of the wrong word in the sentence.

The occurence of this phenomenon is quite rare.'),
('25250f4d96268ed052fce088081152ca4f8a1760', 'da993c9c955badbf0451a53bfe9bc4ef', 'Find the word in the sentence that is spelt incorrectly.

Parul is known as a rigteous and honest lady.'),
('7c9baf65649510837a576c217c08231b1488e33f', 'd605908f584fc3f42b1fcac06dfacdf3', 'Choose the correct spelling of the wrong word in the sentence.

In any time of crisis, there is always one mument that stands out from all the others.'),
('dbc6784c74e2efee4df6d1cb2a5f2014999ee7a5', '041ce464d3d454cc1210a51048c0f259', 'Choose the correct spelling of the wrong word in the sentence.

In our quest for power, we often fail to acknowlege the existence of other people.'),
('5f0e84d0bb9290c5c91fe562f588bf30086cb469', '7fb5a421facc4498b3357d80d5231baf', 'Find the word in the sentence that is spelt incorrectly.

A distinguished academecian, Amartya Sen has taught in India, Britain and the United States.'),
('be0573c0e8e097ea124de28f800a78388379d903', '6e419aa11ba9849fd674d013e4c6c5fa', 'Find the word in the sentence that is spelt incorrectly.

‘Vande Mataram’, a poignant poem, is obviously and indisputebly the premier national song of India.'),
('77e95d2097893edcd1d5b7db2a0350c262d1a0e3', '7e458e0eedf2d97cd02f77230d7d16b6', 'Find the word in the sentence that is spelt incorrectly.

The committee heard that he had been negliegent in his duty.'),
('0361606b49210ab0e73f39338707580c538f037c', 'c41464ac2f2a23aab012479cd1131ab2', 'Find the word in the sentence that is spelt incorrectly.

The precious bookshelf was carefully decorated with religiuos books.'),
('953f71e20ad6c71922c6740caceeefe17a5dda8c', '5578706e0b9f8df7327a1dbff6628dab', 'Choose the correct spelling of the wrong word in the sentence.

The prison is euphemistically called a ‘rehabillitation centre’.'),
('213e3f12802a6c15648c2d20191d7bc7ec605ccb', 'a0333391b21b31bebdb6bb0aaff196c5', 'Choose the correct spelling of the wrong word in the sentence.

Wether we want to admit it or not, we all wish everyone would like us.'),
('335dd0cc94b1436304acfcafe626363eddabdeab', '6036520c9985036c0e83a6c7f7d56c25', 'Choose the correct spelling of the wrong word in the sentence.

This will sound weired, but bear with me.'),
('311a35073bf70f0495df01b46cfcfc44ba8f5573', '630060adfdc95a4257c1b92d21c6649c', 'Choose the correct spelling of the wrong word in the sentence.

Maybe he wanted to make sure he didn’t embarrese her.'),
('f2720e18d3e25cfb17d2c7119fb9489dd8ef54f8', '719670cb570270f9c60c6ae164c60985', 'Find the word in the sentence that is spelt incorrectly.

The west Africans have a heritage of produsing sculpture using wax and bronze.'),
('70c4585da03a7977ff11e8897549d395e24c03d2', 'b3b14ff63055248541070a11a60eb894', 'Choose the correct spelling of the wrong word in the sentence.

The boy found the project to be a peice of cake because it was incredibly easy.'),
('eb38f1540c37b36b55b38f67eb4f58a7c8bd00ee', '9cee0a7ec8db836b621986d0266b467c', 'Choose the correct spelling of the wrong word in the sentence.

The calandar was reformed during the time of Julius Caesar.'),
('7e0cbed046e849ce523b35c0cb3ef52f4eb6ca44', 'd77dc7c1c96c0653febfbd556605c0a5', 'Find the word in the sentence that is spelt incorrectly.

The mighty gaint brought a marigold for the princess.'),
('9e5803b2c3e0ea3df1bf422cd0da8074f691158f', 'a109dce57b689d69889edc1175786f01', 'Find the word in the sentence that is spelt incorrectly.

Shreya prefers wearing green coloured saree on marriage funcktions.'),
('d0be09661bab227dc8f9bc6898971aeb27b94acf', 'adb1c7e264b0a318b1c3e36cb4645d36', 'Find the word in the sentence that is spelt incorrectly.

They were good-hearted girls, unclean, clothed in rags and profiundly ignorant.'),
('6d6c6ebe0740f200136e3f18c2f2fe87c7ea794d', 'f3bf1a4e306fadaae03cf9c4b9252ed1', 'Find the word in the sentence that is spelt incorrectly.

The ministir ordered the engineers to build roads through high mountains and bridges across deep ravines in a week.'),
('63de743722199777555527a9cece9d5cbeb361e9', '6dbd73fc30ebc36c851c58fa83e612f4', 'Find the word in the sentence that is spelt incorrectly.

King Zheng is known to lead an army of a million armoured soldiers, a thousand chariots and ten thousand horses in his misssion to conquer the neighbouring kingdoms.'),
('0cca6c710412aaccbaa7f5f2fe43297b0908ed2a', '3a5f17f061952857eabb0cee87f41a87', 'Find the word in the sentence that is spelt incorrectly.

The Chinese are believed to have a longer history than that of any other civilisation in the wolrd.'),
('92a412593e0421754ff0deac95af376769ce05b4', '97c34a0c28b4937c508b4fd2f8d92f46', 'Choose the word that is spelt incorrectly.'),
('5aaef2dbb954f99463cd26b0be6f5cf8f4f5f2d8', '274230d55fc4dcd830481e685afccddf', 'Choose the word that is spelt incorrectly.'),
('ceae13df5893342c284decfe1a944fbdb26edda0', '274230d55fc4dcd830481e685afccddf', 'Choose the word that is spelt incorrectly.'),
('5fefb75b1ec30004f45edd5e9b7185a129affd9a', '274230d55fc4dcd830481e685afccddf', 'Choose the word that is spelt incorrectly.'),
('3b14ae902ac517ac378ae0608d26217251040b98', '143e739ff45dd9eaed81853716ddbad6', 'Choose the word that is spelt incorrectly.'),
('142af6d23aab8a68cde77fdafd6f5df0efa44105', '6ab23a453a9827f36004d7820a64d32f', 'Find the word in the sentence that is spelt incorrectly.

The islands of Japan were connected to the Asian landmass about 12,000 years ago; the first Japanese travelled across the water in serch of animals to hunt.'),
('46e1e11a4dbff579bf2404b20c714387a7a12a5e', '143e739ff45dd9eaed81853716ddbad6', 'Choose the word that is spelt incorrectly.'),
('cfbcf03156b51212f542d0932e445ffbd6943c3f', 'ef76fa258dbcd7999f59773a1b291615', 'Find the word in the sentence that is spelt incorrectly.

Every season the river overflows its banks and when it goes down it leaves silt for crops to be gruwn.'),
('7b3eae0e65885ce8e116f2567d5af828f619a872', '203a5c6681c487b5deefcad3fc571c54', 'Choose the word that is spelt incorrectly.'),
('996cfc0621b30277f4a32b354ffde801cddf1e3e', '203a5c6681c487b5deefcad3fc571c54', 'Choose the word that is spelt incorrectly.'),
('105ca96f2d86691da5286ebde6a83c92a8fdd024', 'a515d18ffa8cf4e4ad8e1fbd345b31a3', 'Find the word in the sentence that is spelt incorrectly.

It may seem pretintious to say so but I cannot live without my essential articles.'),
('db02d55ec976c370da8c7e3d52a2b53e404833f7', '74a89a0163d5df83ab82b443482e2e61', 'Choose the word that is spelt incorrectly.'),
('68f6e1924326b437ea5306c839433232a2ce115a', 'fe8d6b01bf912fa270fc0dcf079ee015', 'Find the word in the sentence that is spelt incorrectly.

Large-scale hunting scenes and slaugter of wild animals is a heinous crime.'),
('d19b4d9530b7c594a0359fa30774d4097f804128', '3d6303fed521e3ac3efc27bb462a8972', 'Choose the correct spelling of the wrong word in the sentence.

The remoteness of the location
made it difficult for the authoreties to
reach out to the people.'),
('dcd5254ad4b86e0cec38686330213d1d72c1a7be', '0a2055dab54861db0109b64e40dbf65c', 'Find the word in the sentence that is spelt incorrectly.

This was a blatent disregard to
the advisory by the host against it and in
violation of norms of the meeting.'),
('5f12ba5d192b589ec7375ab5554b16f50f6f5706', 'dcb78e1a94c530a23a8582c29ae73cad', 'Choose the correct spelling of the wrong word in the sentence.

They were more often abnoxious than not, impatient with me because my services had been essentially imposed upon them.'),
('91239bd832aeb36c80eb7eb508b9cd58370c0518', '4c117f034dbd36bc7222fec216acca75', 'Choose the correct spelling of the wrong word in the sentence.

The colours of the rainbow seemed to shine through the trianguler prism as the sun hit the object.'),
('237ec13932deac4f4b87541b54e663d5f4504ee2', '3ba270adf809e7912cc71035f41c16dc', 'Choose the best way to write this.

Memberrs of the asocciation have succesfully climbed several paeks of the Himalayan range.'),
('cd56f42c29552ab2a8c7e63a150bd92f2728c751', '2f6f00feb171e4b7a02ed65280b69314', 'Find the word in the sentence that is spelt incorrectly.

The profesor’s niece was planning a pleasant surprise for him.'),
('ff9db636c0b8fab33fb4ca64db52e88fe758d8d7', '384276b8fa782d3fa26bf7ac86f813cd', 'Find the word in the sentence that is spelt incorrectly.

The handloom shop at the Ring Road has many kinds of bags, such as paper, leather, cloth and cannvas.'),
('d84497f9b883e2f0fe8d9fe64b3a6aabebaac7dc', 'a16b06dd03d33320dfeb204f919f6ac5', 'Choose the word that is spelt incorrectly.'),
('21ebd425624ccf63aba12d919584f9501aed6d65', 'bcb1e0cea2ebfa6027191dd4d376979e', 'Find the word in the sentence that is spelt incorrectly.

The government is bringing a new law where every municipial will have its own hospitals across the country.'),
('e3518f119a56ceea54dce2be4cb399ef3a6a8125', 'c61dbc11137acb04503d24a13193a1ff', 'Choose the word that is spelt incorrectly.'),
('433a634dd88fd9cf7732e31c101e66e43ab23f80', '99906dcb9712e7c7756bab835d5e5c94', 'Choose the word that is spelt incorrectly.'),
('98ef8b2b29222402ce073541980add8658c3b2a5', 'ed22dc8b061d93aa0c97431fab56cb02', 'Choose the correct spelling of the wrong word in the sentence.

I received good concesions while purchasing a mobile phone.'),
('ab41615c5eaea3f41fd47d08d7001548c0ea3e1a', 'b1ecf29d00287c1479642353c9a89dbe', 'Choose the word that is spelt incorrectly.'),
('5328fd5e4a4adbac24123401ec53bb47234576d3', 'd7698a3ad4e08e2cc3119f7c96d79517', 'Choose the word that is spelt incorrectly.'),
('6fa5d61990252387c7e121f8a2f57699bb627584', 'fcc391d7cf7c0ec968e7f7104f3f4e64', 'Choose the word that is spelt incorrectly.'),
('aa01f5de2f6cf327fd93a7d34d2daf93be49b9ce', '3837a854993e94eaa46218b8ca832f70', 'Choose the correct spelling of the wrong word in the sentence.

Factories have to follow a proper procedure to dispose of the hazerdous material.'),
('c6ec4548148d4533f874951089e6aa99feba66cd', '6b24b0a70eed933765d2b2020b4a95d2', 'Choose the word that is spelt incorrectly.'),
('74809c930af186a09dd58527114130233ec41ec2', 'd987216b4e518a3503b9b558f66f210f', 'Choose the word that is spelt incorrectly.'),
('b4d5a11a14a7b056a544afe4d42fa5823a474cc3', '467d9c553298eea1bfe4cf312007ea4a', 'Choose the word that is spelt incorrectly.'),
('b2e0ffd8e58a300fad543ecefe17823b1fb71e0b', '41fa68d19fadf71c3f2b49d25ba6e4c1', 'Choose the word that is spelt incorrectly.'),
('ee1c93437439e88960311d3e79e903b96de0c583', '1844a7b4e220d553631797ed4991b9e1', 'Find the word in the sentence that is spelt incorrectly.

The village beggars, no longer ill at ease in the gathering of gliterring dignitaries, sat in their assigned rows and joked with vegetarian Brahmin apprentices.'),
('2a6bb4edfe023d6f3c3550a86517cacd58f07edd', '7702631c2cce02e916c6e941e876a15d', 'Choose the correct spelling of the wrong word in the sentence.

While driving his car, he applied breaks in time to save himself and his family from an accident.'),
('1c58a379a8a26742cfc1b5866f958cfabc138b85', '540c57a41c3e15496342cc5d3710d6fe', 'Find the word in the sentence that is spelt incorrectly.

To achieve somthing gigantic, you have to grind for a considerable amount of time.'),
('da921d24a67c1a2819e5d171b2bcac5f7c99a551', 'f725f3f664be73052ca84c8654d07304', 'Choose the correct spelling of the wrong word in the sentence.

Education plays a crucal role in breaking the cycle of poverty and child labour.'),
('bf9dec0d584be0504feaa3cfaa559ceaa2abf0e5', '9c408f3a9d887e0cf52505eca51e70a2', 'Find the word in the sentence that is spelt incorrectly.

The board reviewing the courses offered by the afiliated college found that the quality of academic programs was usually good but somewhat irregular.'),
('092c529dac8e3fd0529b44c148f7c6d77e34a799', 'cfc50543e9c5439e060c4a332d1106cb', 'Find the misspelt word and choose its correct spelling. If there is no mistake, choose “No error”.

The staff members were attempting to manoeuvre the board of directors for the abolition of pay disparity'),
('72f432747b6025ab60c46438d0954a98c20980e0', '2ac5e2c44498853933d6ea98f138f4a0', 'Find the word in the sentence that is spelt incorrectly.

Being a conscentious and single-minded person, Tubai has become inquisitive and perseverant in exploring young talents.'),
('66b1cbdd8f1fc41674741bf47c66f0fa71abf4cc', '589c823d72fb46c88aa219dca456bc78', 'Find the word in the sentence that is spelt incorrectly.

There lies no guarantee that the hierchical structural framework between the elite and downtrodden sections of the society is right.'),
('d2753536cf70fe9e00887df30475fefcb8cee724', 'd616594da6c4ab00bcb893d8818d8366', 'Find the word in the sentence that is spelt incorrectly.

The new management repeated its committment to the development of the deprived.'),
('d9f76e9fbd7df3c8d04bf77dd452a72241cebd5f', 'c13a40df1a8671f3133b202cf64143aa', 'Choose the word that is spelt incorrectly.'),
('def50bfe20aa5ef88768a35fe7e4254f22c97df6', 'f76bd94175b6827ffc8a5c938a7cc65e', 'Choose the word that is spelt incorrectly.'),
('6f359a6a792a0013196973a3d4d59d9964a31138', '66f42246977eaeb3aacfec0fa44f2ecb', 'Choose the correct spelling of the misspelt word in the sentence.

Governments must translate their
sustainable development goals into
national Legaslation.'),
('82986540371ce1ec4a7e4145726dbf3078c8fbcb', '48866423bb9fa8e71da6767223188610', 'Choose the word that is spelt incorrectly.'),
('cf5c843d29f5200ad5cb145f84dd831b902d5b67', '2126b8acb02147f90c377a26020d5540', 'Choose the word that is spelt incorrectly.'),
('f9497f15279c6be15d435f591f4bc06d5b84fab7', '9865d2c0eae883306c8876e37105bd0a', 'Choose the word that is spelt incorrectly.'),
('a312341eb1991497360f001f8a8d7a854209b6f4', 'ca502e9cee881b47a81e83b91cf2f774', 'Choose the word that is spelt incorrectly.'),
('1d319fe9f0793e4a41bb77d5efdcf3e6b2168275', '650109e87b05db65f47db7b5bc03e640', 'Choose the word that is spelt incorrectly.'),
('540419ca8bb1389f1362d44b47096ebe01c68471', 'eea02a8d02e97b9637defee5dafe36a1', 'Choose the word that is spelt incorrectly.'),
('2510574bb4260905169bdc3bda6093699ca5c02a', '32d76bfa22d0b5d43ffa1e1f7c4e57c4', 'Choose the word that is spelt incorrectly.'),
('56a0ad2cfb8317c199c6381a32001274de6fa86e', 'ec7daeac4c82248ce832efcd42352004', 'Choose the word that is spelt incorrectly.'),
('4bb74ecc01daf6a44dd09335833927701260cf45', '5019f8ecdc9d2837f1d270243259e3ff', 'Choose the word that is spelt incorrectly.'),
('2f59f2ed91bf1ff9f7e7000d07fff2b7c8d4d495', '9dd28754e6d5eec714325da896c4db8f', 'Choose the word that is spelt incorrectly.'),
('a1c08b5c71b24f6db94b672e4321aaf26fbe758e', 'fd8203b9c5bc6589a417b9fc1914c60d', 'Choose the word that is spelt incorrectly.'),
('2c22b18657f0c256793bd644cccbc1854fa7a829', '3a9868aa848842e1acc6e5a36429de0f', 'Choose the word that is spelt incorrectly.'),
('9e6bf5b2565d9d05806d40c7829be7c9e1d4537d', '08a193ae4bde8da1dcf981abbe7be70a', 'Choose the word that is spelt incorrectly.'),
('5637373d25c936250d7b9a87299e4eb83a9d740c', '45f466d4e9af7efc1427c4c1bf3e0089', 'Choose the word that is spelt incorrectly.'),
('0ed4bb88a849645aa4f31e882cd9561c88e53b4b', '12d1e070a77c27c34c6c96df5019c5eb', 'Choose the word that is spelt incorrectly.'),
('f215e8cb64dca2a6bfe1095028331950bb09cfed', 'a45f129b088653a9f610c7454e021b6b', 'Choose the word that is spelt incorrectly.'),
('041cf15caa28f50ad33cf37493507f59f3ab62b1', '0c3538cf8f90d52f5c1ceb4726f34083', 'Choose the word that is spelt incorrectly.'),
('42a659241c2b02ed8a9299ee83df5d0be58177fd', '0c3538cf8f90d52f5c1ceb4726f34083', 'Choose the word that is spelt incorrectly.'),
('8afe0c9f365524f56eed20a462ca328198a42ce9', '20d9376ed02c5c2d9a409e09d5c5e644', 'Choose the word that is spelt incorrectly.'),
('05c0f7037e7cf0977c35fede701f11df5b3a99c3', '37ec6e9b7d13cc4effe3c5ebae94beb2', 'Choose the word that is spelt incorrectly.'),
('20a095df101a93fa057896961d044353e13fad22', 'df0aff3584aefcfd5d36426a9b99d8c8', 'Choose the word that is spelt incorrectly.'),
('a07be9c13ca17b00dbc0b2fa74818aacfe08ed88', 'd3447e3377fd701b5af77f711d7d248e', 'Choose the word that is spelt incorrectly.'),
('260cbe09f09f133d8b72d4fd8266d7e80e30f562', '139610880899c6a78b1e884503fbf288', 'Choose the word that is spelt incorrectly.'),
('6472c3ad19e42ad05b9a439a73e857f738466e69', '2232525750be3eea5559cc22da349488', 'Choose the word that is spelt incorrectly.'),
('85c3b0b3e5fedfe22a698fb708a5588de0cb12e3', 'fc4477d8ca8e49a185fd9e6438aed026', 'Choose the word that is spelt incorrectly.'),
('15e9c58b6cc0dd9605090ba7ee0d01d454842d92', '20830b9f34a8e4fb65840ec23aa074db', 'Choose the word that is spelt correctly.'),
('0ace2a1039b52dc1f9180b83183faac2bb27f9d0', '72b445f803c9b649897374ba8cf88961', 'Choose the word that is spelt incorrectly.'),
('4adcf9a69744c3bd8eca8d799ddf0475a9a40e9a', 'fd61cc911c204ebfece0fab4a279dc60', 'Choose the word that is spelt incorrectly.'),
('37584b2fa97df0d1934fe66fd115eec1948b622d', '67a6c3ece8458444051aaaeaf25ad79c', 'Choose the word that is spelt incorrectly.'),
('231ebb5d054cc2a9b1c9a4fad49beb2d28bbcded', '67a6c3ece8458444051aaaeaf25ad79c', 'Choose the word that is spelt incorrectly.'),
('08f6a01e491664769505d198ff6c52bb1b94dae7', '425202aad17a54274dc7935bbf57b229', 'Choose the word that is spelt incorrectly.'),
('00216aa2c443a259638addee04821aee26b11b6f', '425202aad17a54274dc7935bbf57b229', 'Choose the word that is spelt incorrectly.'),
('1f2ada5eca1c2d7b36124d77d581222f29bc9093', '436553fc8e4723f2d2cf935adde5c474', 'Choose the word that is spelt incorrectly.'),
('c8aa8a4ae02f1908597a5c21799ec916b1f798aa', 'b0e27e36dc5ef047a4cd469cd65c1eda', 'Choose the word that is spelt incorrectly.'),
('45f9d50905929f573105b32addeb254dd120ed6c', 'f5c26fa395c9a99862785a61bd91c97d', 'Choose the word that is spelt incorrectly.'),
('ea6e0de22bdab5b3b98477dc4f113f0207858f1c', 'c91942bb45d2bf7604c4b6297b9c695d', 'Choose the word that is spelt incorrectly.'),
('065f5bf277ee1c67ae73990802336b9d2d815bb3', 'e96c97c9302adc4b6535390f96c3df88', 'Choose the word that is spelt incorrectly.'),
('27d63e163b4526f7bf15532246346a674b5b22ac', '2979326c86484f22328608666164c5aa', 'Choose the word that is spelt incorrectly.'),
('6f6d5e34faa09903aaaf53c2396791d1a52b1613', '50baf95c33870f7a047c40876374f42a', 'Choose the word that is spelt incorrectly.'),
('c7cbe9042165f6d0451b3e364dfbd48b536eb63f', '5ae5a0337d918eb65841b4237fcbcd13', 'Choose the word that is spelt incorrectly.'),
('3557a2e2b452eab8d017438e7a139c89a0647cc3', '15ea901614c8001d033ed9840a51d23c', 'Choose the word that is spelt incorrectly.'),
('1b466f42d94d89e65e4011b86d7c304887ab7bca', 'b5e122de10c771d538143557d9971c04', 'Choose the word that is spelt incorrectly.'),
('ef485b4c0fd1fd228c481617a51369641ef655e2', '825ba7cb7d8bbcb982eee96a32e8e319', 'Choose the word that is spelt incorrectly.'),
('f71685a768b0df427e79cdfcc4969a17735ab9fa', '54299567d2b834713747619f1fd9f073', 'Choose the best replacement for the part that needs improving.

The mother asked the child, “Will you tell me __who did accompany you__ to the airport?”'),
('e42e8ed7f36a2a91cef09c375a213f28302cabf6', '8b9df96f1f4a705b126a87aa7eaf3313', 'Choose the best replacement for the part that needs improving.

The team always anticipate a bowling friendly __pitch on their easy victory__ in the T20 matches.'),
('c534bdfe422dad88feb4164d1768bc7b46067b5f', '85e8821ee29936186236d15a4454d4b0', 'Choose the best replacement for the part that needs improving.

It is very hard for her to provide __the necessities of her family__.'),
('09205b49c3a6d27993645cea3ef3cfe728fad596', '36aa67941b8b3a025fda725a5ec01c9e', 'Choose the best replacement for the part that needs improving.

To the general public, William was best known as a crusader __for peace and as an admired critic about__ social, political and ethical subjects.'),
('6ea4eb7f816cd3450a80ca2bea4980f5cfb7a5b5', '532e2ec5fe17ab07b536d47ffb6d4be4', 'Choose the best replacement for the part that needs improving.

As the rulers of the planet, humans like to think that __it is the largest creatures__ that will emerge victorious from the struggle for survival.'),
('1166da557fde41a13e480f9f799b030e8822f8fb', '629167fd273ce3e5a560e2472e358594', 'Choose the best replacement for the part that needs improving.

If it had not rained, they __would not postpone__ the programmes.'),
('2ea34af65f1f2e9b5e53b62be1bc370c39b7e454', '41481835cf03f3935618d92ed1e8465d', 'Choose the best replacement for the part that needs improving.

Rohan exercised and ate a lot, __lest he should not be weak__ .'),
('872f740cc7f3cc613d29583358d75069a1a572ae', 'a524fe84ebcf32e018d9de7454e57792', 'Choose the best replacement for the part that needs improving.

Do you know __where does she reside__ ?'),
('167f64f3b0ec49702213d5ba316d2d253c479d9b', '9d6202b47bfb89ef49e16bf37b884aef', 'Choose the best replacement for the part that needs improving.

His house __is smaller than you__ .'),
('e709cc6b80366f9c181a32b7b4339d6b7383f3f0', 'd1f3edd3a656c63c37c059818853ccad', 'Choose the best replacement for the part that needs improving.

She was foolish enough to think that __she be completely safe__ now.'),
('1d5f6965459d308d2c7edac33ada0cc917fba37c', 'b0100cd12d4e575a408a1d98364515b7', 'Choose the best replacement for the part that needs improving.

No sooner did Mr. Piyahri Mishra finish his chemistry lecture __that the students began to leave__.'),
('0bcbdeaf324ddafee64a9e8205102210c6f1adb8', 'f6ed5ec31a3dbaa3ed5580f657089b63', 'Choose the best replacement for the part that needs improving.

This book __giving us much information__ about our freedom fighters who lost their lives while serving our motherland.'),
('7337dfa8e1c11fd422c2f7ea9fed99a1de4be64f', '8febbb0990312fe9c29c2cc3b051be11', 'Choose the best replacement for the part that needs improving.

Aesthetic value is specifically a way in which we __can get positive conclude value__ from the world at large.'),
('fe6b49bb78901275b9567f30f001339d9c2c51d6', '5e0af5511397832bb3a24a4687cb7783', 'Choose the best replacement for the part that needs improving.

Ranjith failed in all his exams __as he had been addicted of__ social media.'),
('58fb0026c00a822fccedcfffbeaeb886d276352f', '1cbeaa2a404d3b578b7a24cec7238f9b', 'Choose the best replacement for the part that needs improving.

It is nothing __else your pride which makes__ you say such a thing.'),
('dcc3bd6c55aaafa43b7736827ba8e3b18a2e5d09', 'b2dbf9c54d33aff200cfb0dd196d64fa', 'Choose the best replacement for the part that needs improving.

I had not only __helped her by__ giving hints but also with providing her links.'),
('3f165844c28a0fd0488e5f1cbb87836b61366233', 'd17bb1577a3256110369c3b7847d28da', 'Choose the best replacement for the part that needs improving.

Positive self-talk __have a great affect__ on one’s self-worth.'),
('5960d00c0e2083a348e52370a62030c333d3b169', 'bd1077a4396a951869de28617b140674', 'Choose the best replacement for the part that needs improving.

Even if you’ve never heard his name, you’ve probably met someone with his words __tattooed in their skin__ or heard them sung at a music concert.'),
('1c60b238fea5b592374ed0b5a0acf302088cc478', '7d9524df975e374b82a51e1bd843065b', 'Choose the best replacement for the part that needs improving.

The little boy cried with pain __when he burnt his fingers__.'),
('b56ec3cfc37e37da614bffa1d30b37c94c5c1417', 'ab3f0a8c0fc91e6e831d035179961215', 'Choose the best replacement for the part that needs improving.

The company __do not broke__ the law at any time.'),
('4e356b2c1dd7bdf63621710b345a56b9e219905c', 'f5ab583903268f2f7b9c051f0c42830c', 'Choose the best replacement for the part that needs improving.

He was not happy __until he gave up his job and live__ as a fakir in the forests.'),
('5a3c312012b1386bac9960609a6f3cc19d12f1cc', '1f2e4054b686bec32c3a8abcfbc9e5df', 'Choose the best replacement for the part that needs improving.

Dhruv’s __anger blazed of__ uncontrollably.'),
('76cb9f652a164c942df8889c4713e482ad069f64', '4a370ab8ad1e540bab337677c5c597f2', 'Choose the best replacement for the part that needs improving.

Sonam’s cat used to chase the mouse into the kitchen and __knock through a tower of pots__ and pans.'),
('b2cb446af8ac6a570c4c88fd1c70cccac1805f8a', 'd6106abf6350ecf9a29ad127598e4d04', 'Choose the best replacement for the part that needs improving.

A soldier of the tenth legion leaped into the water as soon as __the ship touches the shore__.'),
('080d65dca8a33d5b8fd254a550ff260536055cbc', '77c2955c00c60442251f11368cc12a65', 'Choose the best replacement for the part that needs improving.

__He has broken his leg yesterday__.'),
('446261fae9c38b9612e22d1bb2baad43cc9b2fbc', '25f5dd305d13115a0d6ce95123a8604f', 'Choose the best replacement for the part that needs improving.

__That Macbook belong to Xavier__.'),
('74afb677a4696b6312a0e0f4b35c497ab14f5a20', '29478a0f41f35226480bf4c9cbd51a1f', 'Choose the best replacement for the part that needs improving.

The wizard, while performing an item, accidentally set his own hat on fire and prompted __the fire alarm to go on__.'),
('c9e81b49ed2023536bc295253d768fb089b7d1fa', 'b79a1a215dbabedc76db778f50b42298', 'Choose the best replacement for the part that needs improving.

The woman lost much __to her body weight due to__ diabetes.'),
('962b9fe40e2100893d8579a82415b85ca9eb8ae8', '0962f384a9c5112e412fe9efd6284904', 'Choose the best replacement for the part that needs improving.

The new chief is __gifted at__ the power of eloquence.'),
('e46639bb4d290256046ad5d80b13ae298f796ba8', '03eabc1c931a900fea0eff1afb000c0f', 'Choose the best replacement for the part that needs improving.

The annual seed festival hosted in Auroville __promote sharing of traditional__ knowledge and sustainable farming practices.'),
('4259ed96b70ebf63fa55f7d948352fe54dacea02', '3161bf1a5bca500199a5ace8b2435a0e', 'Choose the best replacement for the part that needs improving.

He lived on the bank of a mighty river, broad and deep, __that have always silently rolling__ on to a vast undiscovered ocean.'),
('61a3491c4026c73c50dc726ba929a442130ef239', '45374e536063f646b20ef623a58f7446', 'Choose the best replacement for the part that needs improving.

I gave my best dress to her __on condition that she return__ it the very next day in a clean condition.'),
('36b0fd0b6c5ef5ed257abf75682159eaf9e0e251', 'c1bfe729b624e94d8049123aa35d32c3', 'Choose the best replacement for the part that needs improving.

The boy watched a sci-fi movie __in the lieu of playing__ in the game zone.'),
('adb67f4583317f7f2094d9a6f153b129cb036040', 'f1df954b363af1ad077ff350f7d472e6', 'Choose the best replacement for the part that needs improving.

__All tickets of the FIFA World Cup have been sold away__.'),
('ddd8c33df74951650277b8acf2e37a393aad6d65', 'd097b2e455d085c83d10390a1db3dc41', 'Choose the best replacement for the part that needs improving.

Employers in many developing countries report that a lack of skilled workers is a major and increasing bottleneck for their operations, __affected their capacity__ to innovate.'),
('b1c70218f0aebb689f4a37b2e1960cc24b102ffe', '256149b9a3574394e487f76b49decff9', 'Choose the best replacement for the part that needs improving.

Planets in our solar system __close and big__ for them to twinkle.'),
('d0657070d1d3080df7d26ec13aafef18bb14e357', '4affd401040e45286dfa5425a4d97cb6', 'Choose the best replacement for the part that needs improving.

He asked his father when __would come the next letter__.'),
('1d47036c0c2c544d808b80b073941f8d1a4fa712', 'a9aea6a02b71be27bc16be5e7bafef3a', 'Choose the best replacement for the part that needs improving.

He has grown __into a beautiful youth__.'),
('cab11c5118073062d412b4e6733101c4db347ec2', '48dbe979264f5f9b3a0ee1b1562bc7da', 'Choose the best replacement for the part that needs improving.

__We are decorate__ the living-room at the moment.'),
('38eae7a145765abf7266dd2a757a495045651e39', 'a0ee217007cb34388071d1185d3c656d', 'Choose the best replacement for the part that needs improving.

There is an old rivalry between __the three families__ for ages.'),
('7ab7d29d42535da57499340a73544e3b5fe325b6', 'd42acabb28e4d44576fefcb535d01595', 'Choose the best replacement for the part that needs improving.

I consider that every matter must be considered __in every point__ of view.'),
('c42acd20c3b7612d8d646539d5947741059982e5', 'a70fe3163ee05f85cf573a5d1e42e8ff', 'Choose the best replacement for the part that needs improving.

Bill Gates'' fortune was bequeathed __for the old age home__.'),
('f749b05f118e6823677f8a38291006d2960c5282', 'a8a6d63df8a6cda4d680f1f089d1b606', 'Choose the best replacement for the part that needs improving.

The small size of his store __makes it impossible__ for him to stock all the items.'),
('753658e53c419ce5bcc48952729e0a5d5c728de0', 'e4fc55631bbe780e877eb0ddc1cd3fed', 'Choose the best replacement for the part that needs improving.

Shakespeare __is greater than__ any other English poet.'),
('400b364499cf5b10651f7c024c7fbd27a1792470', '1c8e6b8ce0b7697c89064775aa9eedcc', 'Choose the best replacement for the part that needs improving.

An __awkward neither grammatically__ accurate sentence is the result of centre implanting.'),
('4885f4ef2fa331035fc56613bf8e83745478cda5', '7fc3b93eb51610854050de1d2288154c', 'Choose the best replacement for the part that needs improving.

No sooner had she finished her breakfast __that she had received__ a phone call from her boss, informing her that she needed to come to work immediately.'),
('58e2ebfc42578bbba6f53c421763e40b6c34a328', '5b08d3ac0f5fd904c6d71de8255c9086', 'Choose the best replacement for the part that needs improving.

Though very informative, Shweta''s article __was mercilessly rejected of__ the editor.'),
('cac85a123c92e57e795007a390cd0f65562f564d', '9b9b91799b4c03a42afdb5ff603678c4', 'Choose the best replacement for the part that needs improving.

It is a fact that the same judgement can often __be taken by more than__ one way.'),
('ccdd2ad7228a43d9a0a3ef3013de466624311216', '0ff41c8f439ee40e10d89ed33303d42b', 'Choose the best replacement for the part that needs improving.

In yesterday’s fire accident, __her feets are__ burnt badly.'),
('fef1a3e4853b176967d99dea994e27dec060d092', '33d5ddcbb5444b506127bb7f95fe08f5', 'Choose the best replacement for the part that needs improving.

__You have tears__, prepare to shed them now.'),
('62d82bb8528c5c28c5b15166e78048b1b46a2f90', '64bb8bdc777addc05f99bdcab65097be', 'Choose the best replacement for the part that needs improving.

This is the group of leaders __in whom the ruling government__ has placed its trust.'),
('1ff97f81897cad1f5455ed56b27ce5ddb84287e7', '21f1fa3db543c147611968d5bb2bf5b3', 'Choose the best replacement for the part that needs improving.

The woman __to who I sold__ my house was a criminal.'),
('ad34b7ec73092f686852445f526fcef10cf8d248', '787a5bf6de8a3652a5456f6d02c00ae9', 'Choose the best replacement for the part that needs improving.

A sharp fall in the price of jute __have led the poor jute farmers__ to the brink of starvation.'),
('9c1501e7279dd94689d125d2ee1a180538be8e82', '665d1f8494dc121dc8c0c7f479895a44', 'Choose the best replacement for the part that needs improving.

We should not __underestimate the signification__ of female education.'),
('54e2915aaabcef69e46187810c5e2bca95b37ccb', 'e66d5679bd212bc100a1e90590df9eba', 'Choose the best replacement for the part that needs improving.

__Half of the property given__ to his sons by the businessman last year.'),
('41ee9c240e1deb2f57020c68aa80bf4afc7c26db', 'f200d73588f6ee33400a6bb005ed03c9', 'Choose the best replacement for the part that needs improving.

He __wanted to visiting__ the Golden Temple in Amritsar.'),
('64f401039880a2d64f077aa5849efb9b9ff7ab2e', '6baa71846c881212276cc1e10cf891de', 'Choose the best replacement for the part that needs improving.

Had I known that you were planning to visit me, __I should have done__ all the necessary arrangements.'),
('7123a7aaa267b7f037a7aaf809cac4a427d46691', 'ca6ef9007e43466a1b703e05001b0605', 'Choose the best replacement for the part that needs improving.

What exactly have the __teachers being doing__ wrong?'),
('e22154e63c2abfebe343d1f3781e2f03948166e9', 'fd06feee0fbb10fcdb78078a88666ce7', 'Choose the best replacement for the part that needs improving.

__If his father will give money__, he will buy a sports bike.'),
('aec0664841c4686484e4d0830fd045b6e86221dd', '4bf789d26855ca891a666aac3282c5d6', 'Choose the best replacement for the part that needs improving.

The veteran footballer was __expected for reach here__ by 10 o’clock, the notice said.'),
('15359f4f94bfc6e481a85b410131a82225dc918d', '394f708a31bae2cbf147cef1370e501a', 'Choose the best replacement for the part that needs improving.

Mr. Patel is likely to win the __elections in the sweeping majority__.'),
('7c0ed67d3c9a40c655669d5789319de85357005b', '29934bd99068313852c23df3aac638f5', 'Choose the best replacement for the part that needs improving.

Not a word __didn’t they speak__ to the others about the sad turn of events.'),
('433cff1730daa98549c73d4be221244001f0ab27', '180edd9d9622dbde00cf130793700410', 'Choose the best replacement for the part that needs improving.

Before she began, she asked the teacher whether __she write__ with a pen or a pencil.'),
('82a5edd63ad23ccf4350389530a656b0802adb18', 'b01a0cde15e4f30f51dc24aaf5d71993', 'Choose the best replacement for the part that needs improving.

The Sumo wrestler seemed to be __incapable in being tired__.'),
('249c17c7137cec1293fca37999bc9228f3456071', '262f3c11e2e3917d220ca97764d966d7', 'Choose the best replacement for the part that needs improving.

What __flavour ice cream__ do you want?'),
('44b752198036e9ea121222683ba0e526564c8f62', '6ad6fc33a27e5d8db784d8c52d57fdbf', 'Choose the best replacement for the part that needs improving.

__The quality of students of an educational institute is of great importance and a crucial starting point__'),
('ff210712bc600487ca8d59faad9c5626c8061ab5', '7ed5ea533724b4ee71fbda24b50313e4', 'Choose the best replacement for the part that needs improving.

When he was falsely accused of embezzlement, __he was beside himself__ in anger.'),
('aca4116f77f21e3aadaa9b245861e6f5beb79bb9', '3c2df41320d71381fa08385c01c613a5', 'Choose the best replacement for the part that needs improving.

She __is married with__ a rich businessman and has enough money to splurge on luxuries.'),
('b03b68ace124295619bba89cd0b70a169fb0068b', '643c7bdebbc30170246c8eeff6d8a270', 'Choose the best replacement for the part that needs improving.

Sherpas have prospered and __come along the way__ from being just porters to becoming mountaineers.'),
('188158cb357b8212f8214439c8818347fe366f7b', 'fc2cc458d8931d4c39ba46ba500d45aa', 'Choose the best replacement for the part that needs improving.

By next summer, I will have completed my internship and will __have returned to school__.'),
('0ea820a9751e7a80a7cfa8cd9d7a85ac14f1630d', '44cfc935cec650ae0b7f50f22052a313', 'Choose the best replacement for the part that needs improving.

I like to read books, but my brother prefers __to watching__ movies.'),
('2edc6e2a567263c89a5e9018d6f7f4ae66ba56de', '3e55d1548baba13f5ccd0071b4b9011d', 'Choose the best replacement for the part that needs improving.

Farmers have harvested wheat __by using whatever labour__ that was available to them.'),
('c95cdcfed4207d235dc57400253752fe932638a4', '79aaf7b9e19e693c548e1934d173e026', 'Choose the best replacement for the part that needs improving.

The unexpected turn __beside the project__ put the company in a big financial crisis.'),
('4fbb70ca2c629b10b995704d90433c44c30fb3eb', '9a9afdafae06bb7b3b578e6f4afaa92f', 'Choose the best replacement for the part that needs improving.

The cat climbed a tree and __perched__ itself on a branch.'),
('866b281d17503abcdae44ef902b150a300bf359a', 'ab0af6b2e829b73abe9ac06552e48ebb', 'Choose the best replacement for the part that needs improving.

Lily __has dedicate__ her life towards becoming a doctor.'),
('c60539ed8029c56e868d5dd6a364460946e3a566', '20652a10f0ed4fadfda3a7916ab6dd55', 'Choose the best replacement for the part that needs improving.

It was __a quite__ afternoon, so Dan decided to take a nap.'),
('6002b7c74f0564aac3349fee819d95810f6ff474', 'f0a0000db5db1464a0da95abe7721ebc', 'Choose the best replacement for the part that needs improving.

People __say different things at different times__.'),
('4a44c0f7322e0c4f3105fb5849076921b4e6429f', '839d4f4e797fd4f179b2b8e8760b9b4e', 'Choose the best replacement for the part that needs improving.

With all their little comforts destroyed, the survivors were thrown __still farther back into barbarism__.'),
('ef963d13598c49de4cfc3efd87b39196ac4e2420', '84997a37958f9a2bb7e688852ad8d0ef', 'Choose the best replacement for the part that needs improving.

Peer pressure is bound __to effect most of us__ both positively and negatively.'),
('24c006b10c50fd5340a653d2e576881a9c07e4b6', '1daad05925377fed55664412e3f57317', 'Choose the best replacement for the part that needs improving.

The pandemic has challenged __education systems to ensure learning__ continuity, substantially increasing the demands placed on teachers.'),
('88abebe05a1b50306e77cfc2ca2db43f13842975', 'ad92e82d10562fa245cd810a22f0b28f', 'Choose the best replacement for the part that needs improving.

Mohan unknowingly __altered salt instead of sugar__ to the dessert making it taste terrible.'),
('b85c27279efbe4a9e463d3fea93222082c533cbc', '627c1dfc61cca93378f1a00c4e185b6c', 'Choose the best replacement for the part that needs improving.

The Delhi administration is seriously worried about __the warning to civic health__ posed by the polluted waters of Yamuna.'),
('c40c41a0a7b03c28b1b284c351a69b47d6a19cd0', 'db0b453e514a4e1d573050e327309e0d', 'Choose the best replacement for the part that needs improving.

You are always __try with jump__ over the wall.'),
('be822c491fa1528974ef57bdb9e66d994a1cc2a1', '93a6eee668e8167f811d1ef0a2d8e2e4', 'Choose the best replacement for the part that needs improving.

They __are sell their company''s__ products to people.'),
('567b33c952c66621f2b1bef03c7923cf2603c6b8', '0700fffe5b8eaa076b384875d2a8bb23', 'Choose the best replacement for the part that needs improving.

Virtual reality is the creation of a virtual environment
__presented to our senses__ in such a way that we experience it as if
we were really there.'),
('12c1bac8551a64ef3c5e7dc6dd882a538d7a314f', '37ff8e72e66e0395d76f65288351f5a3', 'Choose the best replacement for the part that needs improving.

Larger emissions of greenhouse __gases lead to higher concentrations__ in the atmosphere.'),
('ff686c1750db467e05d0669e132a2b94afab379a', '39d614066b6b8abc6f0de39c27c25a20', 'Choose the best replacement for the part that needs improving.

No sooner had the sun risen over the horizon __when the birds began__ to chirp and the squirrels started to scamper around
the park.'),
('19bd00aced0c61434915297144604903b949ee7f', 'ea797b3ab707cc666ca392c268d1571f', 'Choose the best replacement for the part that needs improving.

Rashmi works at the hospital, __don''t she__?'),
('62e3f36c54e2e504483452419c273e9258166e49', '4ba7a4cb1dcc47f31d27ce3305eb00fa', 'Choose the best replacement for the part that needs improving.

Teenage is that phase of life when __you are proposed to__
the world outside.'),
('e592a4296abaf8a27d6137febda1603bc0358779', '31a09d2164c609cba936bedc4b7118dd', 'Choose the best replacement for the part that needs improving.

Very early in the morning, at the beginning of January,
Opu was lying in bed __waiting for the sun having rose__.'),
('9396bdc4ae3b4b0ab6fd6f44acfe16a56e97334b', 'b268b08f63c2a8e6e9c4b0950e37ba99', 'Choose the best replacement for the part that needs improving.

Newton, after seeing the apple falling from a tree, __began to wonder whether if__ it moved towards the earth and not
upwards towards the sky.'),
('65051f29e88f7a3e176a7b425bc3a6abe33a87f0', '634c8252acc2d813e5f6c6c3ba3d09f0', 'Choose the best replacement for the part that needs improving.

The new chairman of the company __announced attracted bonus for the employees__ on the occasion of the new year.'),
('4e1414326c3b4b16035efc783a1cb2d2645b2732', '8e2a2479773280b1962f6165b05716ef', 'Choose the best replacement for the part that needs improving.

Rishi asked __Karan will he get a new football for him__ ?'),
('fca99cbff456279f9a420d70ed88879ba7941e2d', '2a697ea747b82a5c65bf327fd51c3149', 'Choose the best replacement for the part that needs improving.

If you need any help tomorrow, __let him knows__.'),
('f93221caa04e076af1b8f6bab21fd9783fe7b76c', '4bec51578c04a3d2cd3d49f6db4952c5', 'Choose the best replacement for the part that needs improving.

Helena loves to dig and __played in the dirt__ like any other
child.'),
('afc83b16b2ce204fd7cd1221ba7e74fd611c7279', '86b1133cd6c77a4e2ef3e1e4146f8799', 'Choose the best replacement for the part that needs improving.

The development of skills can contribute to structural
transformation and economic growth __in enhance employability__
and labour productivity and helping countries to become more
competitive.'),
('ef5c31e5ae84316cb33ec8af44623795f46b8c50', '838e25a56c8e733fb9c2b3781c280b58', 'Choose the best replacement for the part that needs improving.

The rise in temperature is playing havoc with India''s
__rainfall which is pertinent__ for India''s agriculture sector.'),
('a59d3235da7453a17b13eea6db8e48e15ec134d4', '70b180824369b8c3870d157b49493901', 'Choose the best replacement for the part that needs improving.

Rahul''s sister says that __my brother is the best dancer in the city__.'),
('fc28d24534eb463d8b1298a9465e451feda722cd', 'eb8a39d235aa9fce3a97f2467d646114', 'Choose the best replacement for the part that needs improving.

A wonder in the plant kingdom, the Great Banyan Tree of
the AJC Bose Botanical Garden at Shibpur in Howrah, __occupies a unique position in__ the world records.'),
('699700519f3c12d132d976cc7a9144667f427300', '6a751c59f7e444f688f69b743d2e2736', 'Choose the best replacement for the part that needs improving.

In today’s world, technology __must be used for feed__ the changing forces in society.'),
('4de02ae9035d5b96dc2808a4fa3e263c87f8d1ae', 'f515035749a7b4f9678aa5f28a312832', 'Choose the best replacement for the part that needs improving.

She can draw very well and just __as creative__.'),
('2b1e89af452253b46dd5ee5a3dbfc7dcc8a14ad0', '3db19da25e20964709c33760da61896a', 'Choose the best replacement for the part that needs improving.

Peter __was brought in the__ penalty area.'),
('a61427ab0ca366bf02393a08ff6da6e894dee8ef', '797584e172bbb26d0ea804b50007e04b', 'Choose the best replacement for the part that needs improving.

Mahesh''s attitude __annoyed me and I blew into__.'),
('3823a89c0c8f174e881b26d6beb1ce05c6b91108', '4e7354d6c5ded8ecc184a5490be27eb8', 'Choose the best replacement for the part that needs improving.

Lewis can handle many of the European languages __with its dialectical varieties__ fluently'),
('5a1a408310e1e1f1b01c96e543ead99159280e2b', '89cdc8663cbfa62bd5c85398f998779d', 'Choose the best replacement for the part that needs improving.

Despite having a broken leg, Sarah managed to __finish the marathon on record time__.'),
('13d5bec7c2d1d90d38b49c10addf62064db08feb', 'f34975a7ec7a55b0efe96e06cc447f30', 'Choose the best replacement for the part that needs improving.

The health-care system is in transition __at those moment__.'),
('c11e36deaa514297d9e77532ea7f0cba5c016192', 'bf2f36c43cab04f2a165a92f8d03a955', 'Choose the best replacement for the part that needs improving.

She will accept his love proposal __if he will express__ impressively.'),
('ac558bbf8978bd1393e532881c54438a83f25eab', 'c9fafb111d0e1ecfc7cc572a9bfbb6aa', 'Choose the best replacement for the part that needs improving.

I am trying to study, __if it is impossible__ with all this noise.'),
('40b943f39887f1da126f173d6a9fd26c602a72f7', 'b22ce084537fb24e32e0480ae554702a', 'Choose the best replacement for the part that needs improving.

Can you please tell me __where is the city park__.'),
('43bd6a535dbb2da42278931b8a1529dfcb2b15ed', '19ab3bfa356adf6a52b794b07741b96e', 'Choose the best replacement for the part that needs improving.

This hill __is a nice place to meditate__ because one can enjoy solitude.'),
('fc82d1f94f8e47dd542caff2e6ca97a88f49fcf9', '39f1dc90b64249f0ffdc23e4392789b8', 'Choose the best replacement for the part that needs improving.

__No less than__ eight pedestrians were killed in the accident.'),
('287df3821977aebff9425b84ba059a7fd165a1cb', '5fa94608e08c610fe89548e30dff9547', 'Choose the best replacement for the part that needs improving.

Meenakshi __called out for the neighbourhood__ to get support for her campaign.'),
('8818a0402801feba4917ba9127044232b420a2e6', 'd59e9180efcb22bc371b2986417b2a59', 'Choose the best replacement for the part that needs improving.

Amal __brightened of when they__ said he could go with them.'),
('5342563887eb1e2a3d2199fcd0a076caf73d3271', '62c25e6a4b4ee9a3c8f684216625f396', 'Choose the best replacement for the part that needs improving.

From a recent research, __evident is it that a lot more women__ have been opting for professional courses.'),
('38127a30027f408fb511ce7c745a7ff1f2e71b1b', '42cb587ff2ce6cfd5fd6e8ec615572e8', 'Choose the best replacement for the part that needs improving.

She is the __least reliablest__ person of all.'),
('dcde02e2311eb728a0215831ca1c5d74b8d50b51', 'e99371c22a4ea870cdda586509fc862d', 'Choose the best replacement for the part that needs improving.

The GDP of the country __has growth rapidly__ since independence.'),
('37c0044bc8290a1b2ded4260b0851fb6eab13ef6', 'f30799492dc943220742d265be4567b0', 'Choose the best replacement for the part that needs improving.

The __frog adopts itself__ to live both in water and on land.'),
('ce2c23621dc2ab921af9c97c6eeb366c8caa72cc', '642c0bc2ccea933d6cbaec26fe5096d4', 'Choose the best replacement for the part that needs improving.

Please ask the dog to __get of my__ couch.'),
('891ddcf9fba47f9df52b00ce77e2d9c94837023c', '81f2342eb1fad3a1ce508f7b23ee63cd', 'Choose the best replacement for the part that needs improving.

Irene went to office __every single day by walk__.'),
('3dbb3ada222941dc55644e8a747bc9fc93fd442e', '2a3306226ce6df66ed6e8f1c88054ee1', 'Choose the best replacement for the part that needs improving.

Greenhouse gases __trapped beside__ Earth''s atmosphere cause global warming.'),
('d145b69f089e06500950128c0bd412933b1a6d93', '00ad802855780d110993685a29c0503d', 'Choose the best replacement for the part that needs improving.

This compartment is reserved for __military person__.'),
('5d33d2234bfb1caef5ac7b6d7cfa980b7a828c27', '671e56cfef27e7e203d82d612581b0d3', 'Choose the best replacement for the part that needs improving.

Abraham Lincoln has been the sixteenth president of the United States and __save the Union at__ the American Civil war.'),
('d571d17deebec8ac983f9db5c658cbc36570c606', '8ef1e466b094bbc84c919b8ce3e094bd', 'Choose the best replacement for the part that needs improving.

My friend Meera and her mother __is visiting__ me this weekend.'),
('a751e1ed2e3e5773ad880aebb4a63cd74cd45748', 'ce98795976b3aa9edebe84004508bea3', 'Choose the best replacement for the part that needs improving.

The young boy displayed an __aptitude on__ scientific research.'),
('b50d56e1ac706f3e509dd9968f67cbe12354c052', 'add525b9ce22d3c8999fccc42cb21a49', 'Choose the best replacement for the part that needs improving.

He __had given me__ that book in 1999.'),
('f06b1868004ae2aab620fd9394bec02cb8c2b958', '0488116b75518da1694a3826020d8c63', 'Choose the best replacement for the part that needs improving.

There is a charm __on the midnight air__ which all cannot experience.'),
('9833165a197f521279eb9849daeed73582c42e43', '685f7a7a48bd43bdad9c6c938b010586', 'Choose the best replacement for the part that needs improving.

I worked hard so __that I might success__.'),
('44e6fe4ff0f6f69a5f5445cfc4879dd32cdf5663', '1bf4ba5f4edd3e9bd2ace4fb4994c36b', 'Choose the best replacement for the part that needs improving.

The stranger stood quietly __for few moments__.'),
('97f431573d4a8cd63040a7edac91feb3ad4ca2b3', '75939c2f75ca253e434be8103006ebd9', 'Choose the best replacement for the part that needs improving.

He was __advised for__ walking alone in the neighbourhood.'),
('71e6b14ab6a2876901e2d7ab3fd112e0e0c99ccc', '58f5b5b8a328f8d5b5ec0b4a97188cf6', 'Choose the best replacement for the part that needs improving.

The volunteers of the organisation __refused point blank of do__ what was requested.'),
('a0b8f5dde554227eeef450d90182a46dcb258a15', '48c205ac63a5a7cddc1adf17c1e0c498', 'Choose the best replacement for the part that needs improving.

Raju did very well in the exam, __he must study well__.'),
('91f47e73d9787248122b5b2454424f4ef730ff40', '766a44f8f2176cdee967f1b78aec7dca', 'Choose the best replacement for the part that needs improving.

At the grocery store, coffee is in __an same aisles as__ tea.'),
('00f590a488dc97032be28d111a591df8acee20c0', '1e51ba2fa0c505fe2d369e4f8c43b80a', 'Choose the best replacement for the part that needs improving.

The waiter __giving the diners__ some complimentary mints.'),
('cd61b9db31f165f28e4f261a047e5b667824424d', '7aabe609febdc0a8e14adf15c96f9502', 'Choose the best replacement for the part that needs improving.

The cat was __lastly see in__ the backyard.'),
('e995abf9b5317f5dda09fbc250af448d7a5be046', '1be979a33e71fa6b258b1a3adc9930c4', 'Choose the best replacement for the part that needs improving.

Watch your step - the third stair __have a broken__ tread.'),
('7a954f79a7d516a0ca08ebe249f708451f747925', 'ca3420c2e707d043350c1fff3a6c2c48', 'Choose the best replacement for the part that needs improving.

The Tagore House __is rehearsing a skit__ for the school’s Annual Day Function.'),
('b2ce5802f951f5bb3ee373923865da63beb50dfe', '1159079c29e0f8f488b4819af5eeb6eb', 'Choose the best replacement for the part that needs improving.

The number of homes __with running watered__ has been rising sharply since 1985.'),
('561ccc094e317bbf43930a101a93fd9e1baa168d', '3994a46ef0f4da15a7950f9286275ffa', 'Choose the best replacement for the part that needs improving.

She was __fined of driving__ over the speed limit.'),
('6ebff2ea3e0427dd87cc7563d55e526aaf0095b0', 'a753b1f0ce9984e7ce1cc539c3538d64', 'Choose the best replacement for the part that needs improving.

This has __sharp decreased__ the cases of water-borne diseases.'),
('24311535d74f3458f36f5fec75111351ce5df9d3', '420301102980d449e827f2cc00a4253c', 'Choose the best replacement for the part that needs improving.

There has been a spate of some __unfortunately events__ in Madurai.'),
('bb6ce9d46086e5fa02260348c813dfe4a20d3b70', '4f13a3f443d3774fceb83a02000fee85', 'Choose the best replacement for the part that needs improving.

Drive two blocks and __turn right at__ the traffic lights.'),
('5fb743225f0508fd668db4beda2737d46e5cd1c1', 'be5af233e28244c9a8c45a34c964133d', 'Choose the best replacement for the part that needs improving.

Even in __time of natural__ disasters, the farmers had to pay their share of taxes.'),
('2fcd2fb821e4b007e983100b2f2de5e7dc62ada8', '1ea8f08fff3b5c701389ba02cf133cf3', 'Choose the best replacement for the part that needs improving.

I like to hang my laundry outside in the __suns to dry__.'),
('95949351fbfaedb9674bc34f5184ea9fd08083eb', 'fc25c8609bd94645c8aa65b744b2f2cb', 'Choose the best replacement for the part that needs improving.

A __fully grow__ Chihuahua weighs less than the average house cat.'),
('b2d70a8596c85ae445be9d0274215bc7653b8674', '5780080a5871834622920eaeadb74d19', 'Choose the best replacement for the part that needs improving.

The dog will whine at the door when he __wants to go__ out.'),
('43aca4fc8cf6480fa2c05076138a0c80e10d795b', 'bd20bb2082431df128c90f19d1852ff4', 'Choose the best replacement for the part that needs improving.

The thieves entered a house at night and __decamp with valuable__ worth Rs. 50,000.'),
('1db59a31ca550f5690963724f7f55f92066763fd', '160361cead3eea666cc0fc2d213c603b', 'Choose the best replacement for the part that needs improving.

Their appointment __lasted for__ almost an hour.'),
('0ad31f66a333cbb16e0fe06a20bc9f7668b8a918', '0a145b2451d3ed2aab9b507f0406177a', 'Choose the best replacement for the part that needs improving.

A young girl was kidnapped from the __mainly street in__ 3 o''clock yesterday afternoon.'),
('feb62eee3dc3548219d47ba09895f528ed7d7eaa', 'e5d3e5b1390d86f557bca4f7ead1a933', 'Choose the best replacement for the part that needs improving.

The dog __chased the ball__ into the neighbour''s yard.'),
('e1ab3f37a862e3b2b8591fd551ebddf8dbac6f4c', 'c676dbc0c05ec99dc58ee9784e8c43e1', 'Choose the best replacement for the part that needs improving.

There are a number of places of historical or __religiously importance__.'),
('f47e0d20cffc978447d1c835c4ff8deca2095e45', 'ce1a6c5df73e7d33f961cfa0687b5f46', 'Choose the best replacement for the part that needs improving.

He always checks the weather in the morning before he __leaves for working__.'),
('5656e0e7619bcc2648d87dca89e5ad62957f22f5', 'c88546c5fead9499fd4d4ba53bcb3470', 'Choose the best replacement for the part that needs improving.

My new shoes gave __me a blistered__ on my right heel.'),
('35079aeec8e336497c7f98e86bf9cf7740ae22c5', 'c5be242315389cb4632e53183ce9a4a6', 'Choose the best replacement for the part that needs improving.

Remember to close the windows before __you leave__.'),
('5f390f2a05c395b3e81d060e44ef7cc2a5dd1f3f', 'f8d7cb109e5f6a6eb77832b6d9bfb504', 'Choose the best replacement for the part that needs improving.

The early morning flight is the __lest expensive__.'),
('a1f778d73f2bfffc2b6d0bb615cc8ea1cca6c6d4', 'a41be8d7c414423a3f560d7748c697a7', 'Choose the best replacement for the part that needs improving.

His shoes were __soaked from walk__ through the dew.'),
('677bcd10df09b76ca4f83d9dbb83556cf27c5e44', '4ca75604aea8eb51086f6e756bc1ec80', 'Choose the best replacement for the part that needs improving.

But what of the young people __whom are part of the cricket crowds, some of who are presumably born in England__?'),
('63380a2389b255ac24910074d245e81ed4a70e50', 'fb31ce08e36ae5ed4106f20f0ebad4d9', 'Choose the best replacement for the part that needs improving.

There has been a __noticeable fall__ in the number of children dying from malnutrition.'),
('2f40884a07ccd49d00ac9a0fe8c4c7ddc0519bd5', '67adaed987e1669573901f89da4f06ae', 'Choose the best replacement for the part that needs improving.

Dad said that, “__She would have been a great sister if she was just a bit more careful__”.'),
('5631b7fae6b42a21e8ec6f727e46a6c55668dfd4', 'a3f86ce65a2f5b0edcadf68599aaac0b', 'Choose the best replacement for the part that needs improving.

The number of women working outside homes __has been steady__ increasing.'),
('eabc2c7f19b5e9e32d437c842603887dfd7d24d4', 'e7cd43efe921ec5b88e611e23463ad7d', 'Choose the best replacement for the part that needs improving.

Bloomberg Businessweek is __not more popular than__ some other business magazines in the US.'),
('37296bb10b0a52b32cdbee341cd7db03a67a2fae', '0c9db021d7efd9a71dd8069a2727e2d6', 'Choose the best replacement for the part that needs improving.

Finally, here are a few examples __of passages and their précis__.'),
('613e2b727e0d8b2b851b1df72f630e81fda190fa', 'b186173084fa11be4a8a7dacd5e4e52e', 'Choose the best replacement for the part that needs improving.

Santa Claus stays at the North Pole when he isn’t __out deliver__ gifts for Christmas.'),
('8384e628a2c95797f3af3b842d2bb16a8adcf680', 'c29583535a7a9521f3d43327aa0ab529', 'Choose the best replacement for the part that needs improving.

As Simon had already been to the park, he __lead the way__ for the other children.'),
('173eb06c04835a0f1051c24ef97322bf932d7c40', '9e21f2f5f6d28a0b4c43bb6790d020dd', 'Choose the best replacement for the part that needs improving.

Between Raima and Saima, the former is intelligent, while the __latter is__ beautiful.'),
('ca2037581d0aa22b8ed1c518d7e65c6b8cc4d5a1', '3324bbd31b8dc657d9c63228b121e94f', 'Choose the best replacement for the part that needs improving.

They are cautious about their car __as it’s__ door is broken'),
('da6e43f649ce424611ec6456a006da98a4b3a58f', '384b7994583abbe75221d97ffd173d0e', 'Choose the best replacement for the part that needs improving.

His last trip around the world __taking a toll__ on his health.'),
('ad80535e1fde1cd1a531261605b4f3df9b4e3578', 'a11f249dc58c9db0b52a80539043fcbb', 'Choose the best replacement for the part that needs improving.

The __child felt down__ from a great height.'),
('4054798559ce95043db2f4fe67d75f4a7af4636a', '5355234d388f3fbae4321f419e81ce34', 'Choose the best replacement for the part that needs improving.

The application of the medicine seemed to __lesson__ his pain.'),
('0a160e3d23906cd1215842172770fdc9fc265b14', '8ed7d4e8ad6463aa257d1ea7246b4541', 'Choose the best replacement for the part that needs improving.

The flames of the fire __leap into__ the air.'),
('b7f0eb73be4a1a232c475d2bd996145aa0f3aef5', '2ca69d35aecc92752b7e7e9b8807878d', 'Choose the best replacement for the part that needs improving.

With __tear eyes__, she said goodbye to her dear friend.'),
('833992c1286133cba516202514da758c446e5333', 'd838173a1b4f10da714ff29a0bc04d1e', 'Choose the best replacement for the part that needs improving.

Nobody was interested in the fish __who Gopal had catch__ from the river.'),
('b3d42c53cb0de02d588f0d993bebbea7bcb9cb31', 'e7e9b20af4afa90b77fa23351faba79e', 'Choose the best replacement for the part that needs improving.

You can have a comfortable journey __only then you are getting__ your seats reserved in advance.'),
('c6de5e3978d706fc3a77dccb04a886a0fd722fbf', 'c76c54a0c332ef980a1311ffd9cc0e52', 'Choose the best replacement for the part that needs improving.

Eighty girls sat there at four long tables, __doing their homework by__ candlelight.'),
('3c0ee3e5045c4ab3789e1e8a65204d0a19e54e0c', 'b9cc2ddaaf1feb805b2652ba933b9a30', 'Choose the best replacement for the part that needs improving.

His tone was neither of anger __nor sorrow__.'),
('e85207e1f6a6f6e3dff344ad649c7abdfdea8bf1', '3743da19050e02a50c764cf15b52cfa6', 'Choose the best replacement for the part that needs improving.

I __reached__ at London only this morning.'),
('ccba99ce157470233055812cbb6b46bcc1ca981d', 'cc922c2ccb46d1841f7f0b7b2c044e90', 'Choose the best replacement for the part that needs improving.

The water at her place __was cool and had__ a metallic taste.'),
('8f6723fe844fd68ebb46fed1df1abb4c1c386fe2', 'c64c289a685213c7b68c93421887959b', 'Choose the best replacement for the part that needs improving.

Although the waters may have receded, __the aftermath of one of the world''s biggest natural disaster had__ only just begun.'),
('cd434cf151ae443bbaf4875aa981d4e8282c01e6', '47b94d4b6865a9366d4ee10467ab80e5', 'Choose the best replacement for the part that needs improving.

While the symptoms __are troubling__, they typically resolve within two weeks.'),
('6ab4c812bd4fc77c343f93f0540c721f557fb9f8', '0a2f8272ef09c1c4249be7b15f25b759', 'Choose the best replacement for the part that needs improving.

The scientists have so far focused on __improve cropped__ yields.'),
('af94b7542d5f964be25054435ab2b96ca7897f6e', 'd845edebd7cd787f9b3400c635fe96fb', 'Choose the best replacement for the part that needs improving.

While travelling, one comes across __the larger number of__ people.'),
('052ec8b78b63b9b7255dcface2ef408d490009bc', '632453e30fae4f4d214715ee4a830291', 'Choose the best replacement for the part that needs improving.

A better plan __is to going and has__ a lavish dinner at a fine restaurant.'),
('900022e352e70527047e6a3160b57d72b0278993', '2e6f9c15ad7dd271e005e67898f226a0', 'Choose the best replacement for the part that needs improving.

__Major hubs of__ the information technology industry is the Silicon Valley of Central California.'),
('66e2ec15c3bd48cfb34e8b04953701c2bbc43772', '037f2a24f175598ac5f06401d1304990', 'Choose the best replacement for the part that needs improving.

Why are you __looking on my__ face like this?'),
('d3db2d5e153425eab335e9840ba481fa921ff848', 'bf8e5c9142c177da94f1856c2736e76d', 'Choose the best replacement for the part that needs improving.

She was stuck in __his imagination for many a hour as a force__ to be reckoned with.'),
('89a1ff0615eaf4d45fae501ec3147e038ad3417e', '8bd7c603f660cacb15df374f4d4ac6dd', 'Choose the best replacement for the part that needs improving.

The laws of nature __are unbiased__, ensuring that eachperson benefits from its bounties.'),
('cffc1e8f31cf4c0b89dbc8f4ff6dc27dfb3bcf56', 'f8c5674398be38f2f4caa11f8b3926ae', 'Choose the best replacement for the part that needs improving.

Her forty-fourth birthday __had just passed, unnoticed by all but herself__.'),
('daa25689796a89740f72f58a2f5442b48e2c6140', '944aa942a9713c649b9c3334539d095e', 'Choose the best replacement for the part that needs improving.

We have the responsibility __of finding our__ daughter.'),
('be5ed180c178f4ff0949eee15340c9b81ebb7be5', 'ebffd8f490f096037a10987866073698', 'Choose the best replacement for the part that needs improving.

You are not supposed __to touch these__ books.'),
('0c9ca84bac0d2fae214832b84977de3cf1595956', 'b773e50ce93b9d0f0534e808ed87b36e', 'Choose the best replacement for the part that needs improving.

The fashion industry is one __of the largest contributors__ to global warming.'),
('b81b73fdeb5d5286c74cc7f7bcfa9e4fe432b2af', '7684d5f540912c1dd44f0f557c144f93', 'Choose the best replacement for the part that needs improving.

Do __you mind me to being__ here while you are working?'),
('030e41f2e1dddb39bf55f6f7438a3e1b366f7e12', 'e059cf0334c0793cc5c920f0922ed1a7', 'Choose the best replacement for the part that needs improving.

I told Pooja __that she could have use my car to get around__ while she is in my hometown.'),
('444235e326354d699864001225a9ed0c7725cdf9', '1691258c61b2f4f5adcfe2ada0c197cb', 'Choose the best replacement for the part that needs improving.

The minor project put forward by the government __is now moving around into__ its third year.'),
('4cac2c6624ff52e33324c336ddbacee269340165', '2221051cd732dfc9d8be6efa7925f875', 'Choose the best replacement for the part that needs improving.

The student __apologised the teacher__ for the delay in submitting the assignment.'),
('7be75714f52037fae60babb4e16792c8b39d43e2', 'e6d6738278d335daa91355a774d3abb4', 'Choose the best replacement for the part that needs improving.

He’s not __so friendly like__ she is'),
('1d86f708f20f7303e25d82aa4f1e6e5e99115edb', 'fcf28792b2910d538f929e6f74f61b0a', 'Choose the best replacement for the part that needs improving.

My father was always __ordering about my sister__.'),
('a364a13cad3c74dde9f811a16599423abb4df584', 'e8c260c3c0944234225e8a4468d192d8', 'Choose the best replacement for the part that needs improving.

You are welcome __to partake__ this light refreshment.'),
('697bc110c87523b98d26564d1ebcfe73ebe70200', '1e55086f98403afb1a9cb4a77e400bc4', 'Choose the best replacement for the part that needs improving.

They each listened carefully to what __each other__ said.'),
('ab63b302a1583c5a9bc06839bf2873666ec3bdc8', '1fa5f2b43f2f1bc2c6e00add6374d8c0', 'Choose the best replacement for the part that needs improving.

__Since setting up__, the charity has raised a million dollars.'),
('040089d1fa90215b0cce690f40f370bf99881e73', '73f16aa1721ea4ebbd2523496a598e94', 'Choose the best replacement for the part that needs improving.

I can’t __make out__ my mind about taking a vacation in winter.'),
('22bb790b0a27a1602f73fa97d194862f04622b68', '5c6e01cd85207bbcc2e14a6c57d1b9fc', 'Choose the best replacement for the part that needs improving.

It is quite difficult to __make on__ what this doctor writes.'),
('0305602e52661a1a43e5bcfd08275e558bd393ee', 'bc8d053cf6a4971ad1feb0692843cea0', 'Choose the best replacement for the part that needs improving.

__Whom was the person__ that you wanted me to contact there?'),
('c509324b12cb38cc2e461a77281ac63a02b0fa6a', 'fbd35a824b85b468e8fad53e8ada1af2', 'Choose the best replacement for the part that needs improving.

I don’t fancy __to go out__ this evening.'),
('54900b8d2c47db8333b44b2ff172ee4188ab93f7', 'e309be7cf455302125fcebd71615dc56', 'Choose the best replacement for the part that needs improving.

The show flopped miserably __to the utter__ disappointment of everybody.'),
('bb66800765ef194d98c21932a510ae8099587ef5', 'e11d1fe1147ad541140d3787fb54412b', 'Choose the best replacement for the part that needs improving.

The news about the surge in Covid-19 cases __is broadcasted__ every morning.'),
('379391051c521260582ce3e9fc33333d6124445f', '3b76cf93871cd73b0e0c22a1f3248d01', 'Choose the best replacement for the part that needs improving.

Megha’s habit of procrastination puts her colleagues __on lot of trouble__.'),
('acc86cfa43a84c52edffda6749c781ce0a25243a', '6e0ed306756a26f0e5b86d1802cb168b', 'Choose the best replacement for the part that needs improving.

He felt dejected but the feeling __passed out__ in a minute.'),
('034d2d328545c01de532c68ea81a917ee3d579d7', 'eb44d4b6478ed7df5eac2b6d3f634eac', 'Choose the best replacement for the part that needs improving.

The shopkeeper was obliged to dispense __to the service__ of his salesman.'),
('290b5a67e0d4cc79cbd1bfe1c86abb8aec460b1e', 'df45d1fc90f5efd47c0679730a7aa0a5', 'Choose the best replacement for the part that needs improving.

The report that markets __are open__ is not true.'),
('b18389c28df70219d886773911b24c003cb3ebec', 'e1105e4f8fa4d606bae72d2351df0be2', 'Choose the best replacement for the part that needs improving.

Once Birbal was forbidden __for attending__ the king’s free lunch.'),
('f1bcd65faff9e3de0a895bd7de40f7695abfc596', 'f96d38172f8ba2a66c8a24497e652ba1', 'Choose the best replacement for the part that needs improving.

It is __much more difficult__ to judge oneself than to judge others.'),
('c816f38171ba37dd886b0f8372eee3de9e199bce', 'dab38ee0e68a555aec0ea205d3a1edc6', 'Choose the best replacement for the part that needs improving.

I have online science classes __for Wednesdays__.'),
('1a920309c64e0410e3d189ca2d2e621d876fba2a', 'd3acacf01b512026223ae3aec80ddcdb', 'Choose the best replacement for the part that needs improving.

The eldest prince was declared the __heir of a throne__.'),
('be1c4b9c133cfbacc6ce1ae51f1c9776d1616d4f', '550a3884deb1356e1caa1c5acd9479fc', 'Choose the best replacement for the part that needs improving.

The workers __has called up__ the strike.'),
('524442e097bf6645914dc78e9fd432b2a1114bcd', 'f12628828832e14f628f7328f747069e', 'Choose the best replacement for the part that needs improving.

The pilgrims __were fined them__ one thousand rupees each for littering around the shrine.'),
('d0ccfdf82f83b47e6d1a00c9ea61dd6222cfa8d1', '6f79afe4d926394a5d3a74c06b651909', 'Choose the best replacement for the part that needs improving.

While driving down, Girish __having to apply__ for official permission to cross the two states.'),
('8881594e059543189e2088402fbabe31c09959d7', '12018bc189e83a001c97a3223b18eae6', 'Choose the best replacement for the part that needs improving.

I’ve discussed all the options with you. There are __no more__ options available for you.'),
('d6f2162c9a43b6c1fc382e2ea6cc4d89943f65b9', '1d82c7caff3da13456dd9d57e8115bf7', 'Choose the best replacement for the part that needs improving.

It’s not our book; it must be __theres__.'),
('9eeac05661302b04d36f9ad754bbf15bb47cd024', '8146d72ef8e035ff145f5a630857f2d8', 'Choose the best replacement for the part that needs improving.

Preparing children for uncertainties __keeps them in readiness__ to face challenges.'),
('aa3f4bc09daa6cd4e6033b553baf627e3aa1ebc9', '99596371364a8af6b5111680983024b0', 'Choose the best replacement for the part that needs improving.

__With magnifying glass__, we can observe how minute insects like ants behave.'),
('7167fa00ba769a4509e927424a205eaa57d5afdf', '226d3a3d7d63afe2d0a6ec36c67338c4', 'Choose the best replacement for the part that needs improving.

After the old building __was pulled out__, the building contractor surveyed the progress of the work.'),
('e0e475a14ff6e33c6d5e02af9941cff281a7f056', 'f7f6e790e200a408bf1a2132e6416487', 'Choose the best replacement for the part that needs improving.

Sameer __gave very less information__ to Muneer about the progress of the work.'),
('c7b631d26f4e6b1986eb7fe63ba069b7ca04efa8', '1f229448501b28417aff00a552ee5f39', 'Choose the best replacement for the part that needs improving.

Japan has made important and original contributions __inside some fields like__ photography and electronics.'),
('7d1fb9bb7d99a96c5e27995a9e8403a0ebb20384', 'f239d2cfed445da8e4df16a634278c4d', 'Choose the best replacement for the part that needs improving.

It is the responsibility of all of us to invest time and effort in verifying information and __not follow victim__ to fake news.'),
('2246fb978c2206bad29098f915ad5425182e1fc8', '692b91ed2b9e4c249ed6c474925b3ba2', 'Choose the best replacement for the part that needs improving.

Fermented vegetables can be stored for about a year __without going bad__.'),
('79e1932f09c88e69a3100fda9934f00e5988a95c', 'ee9f4922c28173e4d605136c3d17eec1', 'Choose the best replacement for the part that needs improving.

We were quite impressed with the enthusiasm __that she work for__.'),
('09b3df769f6482747ff9b1dc9e907a06c2aed163', '897c8c3989cb0846a1b721c6d360bf7f', 'Choose the best replacement for the part that needs improving.

A heavy fine __will be inflicted with them__ if they do not pay the taxes in time.'),
('7aba4d1a30f2fac2532cf42a57ddd615af26c698', '2e31f344086a64ae5ea24e643bcffc3c', 'Choose the best replacement for the part that needs improving.

__Regard of whether__ the students were ready or not the teacher announced the dates of the test.'),
('758d14dd31ece9181b8fee343be6c66e3dde1e72', '103581c88ddc6e29d7830fb11f29d71d', 'Choose the best replacement for the part that needs improving.

He __lost his heart__ because he could not cope with the difficult situation.'),
('e348fbf0df42b99c534d4eb2b5ff5a7e00a509cb', '09bbe322d0ff6c39aa9015412fa4fdcc', 'Choose the best replacement for the part that needs improving.

His fine voice __has never heard__ in this hall again.'),
('49adf7bbd7635aff14adfc604bb4ce3b80fcaf0f', '4c9a36880bd1f7ad6a26edf5db16cd15', 'Choose the best replacement for the part that needs improving.

What __kind of the book__ do you want?'),
('e6505b09ab3a50bbf720ffa7e32d078c8d527f42', 'ed974e9ea4fb44170d33e7082837bb1a', 'Choose the best replacement for the part that needs improving.

The porter __denied to take__ the money.'),
('3eeaa762fffe60574ad22ccdff3f9d533dc22c07', '54a245122c8a62f3dcf717af26fe8f70', 'Choose the best replacement for the part that needs improving.

__When challenged__, the man had no answer for his actions.'),
('ca0a182a9f5d310b00908b4941bc08739875266b', 'fba324670897f7ebdb96465a0879ccc6', 'Choose the best replacement for the part that needs improving.

The mare hurt its hooves __when running to__ the forest.'),
('867b0172c5f3e5ad7c44fb0e0f028e776eadf59c', 'e36d5d8279043f9448fc224f501a4b69', 'Choose the best replacement for the part that needs improving.

Suman performed __at the festival well yesterday__.'),
('2bf8f1c6c8676ec053669c002cfdb82467c13421', '450e9b16b65d345056fdba5d3b948a60', 'Choose the word opposite in meaning.

The __cynical__ investors believed in every word the analysts said.'),
('bbe0efae803cd6a98d53f9207d7ae4158922ff30', '6c42ef89e4ee16596fdbf75bb39171c8', 'Choose the word opposite in meaning.

Mothers have great __animosity__ for their children.')
) AS v(hash, was, fixed)
WHERE m."hash" = v.hash AND md5(m."text") = v.was;

-- Tells running servers to fetch the changed questions.
UPDATE "AppState" SET "revision" = "revision" + 1 WHERE "key" = 'mcq-revision';
