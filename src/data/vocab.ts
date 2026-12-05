// FILE TỰ SINH bởi scripts/build-vocab.mjs — sửa dữ liệu trong scripts/vocab-source.txt
// Chữ Hán, pinyin và nghĩa đã được kiểm tra; phồn thể chuyển bằng OpenCC (chuẩn Đài Loan).
import type { VocabWord } from "./vocab-types";

export const VOCAB: VocabWord[] = [
  {
    "id": "greetings-01",
    "topic": "greetings",
    "zh": "你好",
    "zhTrad": "你好",
    "py": "nǐ hǎo",
    "pos": "Cụm từ",
    "vi": "xin chào",
    "ex": {
      "zh": "你好，很高兴认识你。",
      "zhTrad": "你好，很高興認識你。",
      "py": "nǐ hǎo, hěn gāo xìng rèn shi nǐ.",
      "vi": "Xin chào, rất vui được làm quen với bạn."
    }
  },
  {
    "id": "greetings-02",
    "topic": "greetings",
    "zh": "您好",
    "zhTrad": "您好",
    "py": "nín hǎo",
    "pos": "Cụm từ",
    "vi": "xin chào (kính trọng, với người lớn tuổi)",
    "ex": {
      "zh": "您好，请进！",
      "zhTrad": "您好，請進！",
      "py": "nín hǎo, qǐng jìn!",
      "vi": "Chào ông/bà, mời vào!"
    }
  },
  {
    "id": "greetings-03",
    "topic": "greetings",
    "zh": "早上好",
    "zhTrad": "早上好",
    "py": "zǎoshang hǎo",
    "pos": "Cụm từ",
    "vi": "chào buổi sáng",
    "ex": {
      "zh": "老师，早上好！",
      "zhTrad": "老師，早上好！",
      "py": "lǎo shī, zǎo shang hǎo!",
      "vi": "Chào buổi sáng thầy/cô!"
    }
  },
  {
    "id": "greetings-04",
    "topic": "greetings",
    "zh": "晚上好",
    "zhTrad": "晚上好",
    "py": "wǎnshang hǎo",
    "pos": "Cụm từ",
    "vi": "chào buổi tối",
    "ex": {
      "zh": "大家晚上好！",
      "zhTrad": "大家晚上好！",
      "py": "dà jiā wǎn shang hǎo!",
      "vi": "Chào buổi tối mọi người!"
    }
  },
  {
    "id": "greetings-05",
    "topic": "greetings",
    "zh": "谢谢",
    "zhTrad": "謝謝",
    "py": "xièxie",
    "pos": "Động từ",
    "vi": "cảm ơn",
    "ex": {
      "zh": "谢谢你的帮助。",
      "zhTrad": "謝謝你的幫助。",
      "py": "xiè xie nǐ de bāng zhù.",
      "vi": "Cảm ơn sự giúp đỡ của bạn."
    }
  },
  {
    "id": "greetings-06",
    "topic": "greetings",
    "zh": "不客气",
    "zhTrad": "不客氣",
    "py": "bú kèqi",
    "pos": "Cụm từ",
    "vi": "không có gì (đáp lời cảm ơn)",
    "ex": {
      "zh": "不客气，欢迎再来！",
      "zhTrad": "不客氣，歡迎再來！",
      "py": "bú kè qi, huān yíng zài lái!",
      "vi": "Không có gì, lần sau lại đến nhé!"
    }
  },
  {
    "id": "greetings-07",
    "topic": "greetings",
    "zh": "对不起",
    "zhTrad": "對不起",
    "py": "duìbuqǐ",
    "pos": "Cụm từ",
    "vi": "xin lỗi",
    "ex": {
      "zh": "对不起，我来晚了。",
      "zhTrad": "對不起，我來晚了。",
      "py": "duì bu qǐ, wǒ lái wǎn le.",
      "vi": "Xin lỗi, tôi đến muộn."
    }
  },
  {
    "id": "greetings-08",
    "topic": "greetings",
    "zh": "没关系",
    "zhTrad": "沒關係",
    "py": "méi guānxi",
    "pos": "Cụm từ",
    "vi": "không sao",
    "ex": {
      "zh": "没关系，你别担心。",
      "zhTrad": "沒關係，你別擔心。",
      "py": "méi guān xi, nǐ bié dān xīn.",
      "vi": "Không sao, bạn đừng lo."
    }
  },
  {
    "id": "greetings-09",
    "topic": "greetings",
    "zh": "再见",
    "zhTrad": "再見",
    "py": "zàijiàn",
    "pos": "Động từ",
    "vi": "tạm biệt",
    "ex": {
      "zh": "明天见，再见！",
      "zhTrad": "明天見，再見！",
      "py": "míng tiān jiàn, zài jiàn!",
      "vi": "Mai gặp nhé, tạm biệt!"
    }
  },
  {
    "id": "greetings-10",
    "topic": "greetings",
    "zh": "请",
    "zhTrad": "請",
    "py": "qǐng",
    "pos": "Động từ",
    "vi": "mời; xin (lịch sự)",
    "ex": {
      "zh": "请坐，请喝茶。",
      "zhTrad": "請坐，請喝茶。",
      "py": "qǐng zuò, qǐng hē chá.",
      "vi": "Mời ngồi, mời uống trà."
    }
  },
  {
    "id": "greetings-11",
    "topic": "greetings",
    "zh": "认识",
    "zhTrad": "認識",
    "py": "rènshi",
    "pos": "Động từ",
    "vi": "quen biết, làm quen",
    "ex": {
      "zh": "很高兴认识你。",
      "zhTrad": "很高興認識你。",
      "py": "hěn gāo xìng rèn shi nǐ.",
      "vi": "Rất vui được làm quen với bạn."
    }
  },
  {
    "id": "greetings-12",
    "topic": "greetings",
    "zh": "高兴",
    "zhTrad": "高興",
    "py": "gāoxìng",
    "pos": "Tính từ",
    "vi": "vui, vui mừng",
    "ex": {
      "zh": "今天我很高兴。",
      "zhTrad": "今天我很高興。",
      "py": "jīn tiān wǒ hěn gāo xìng.",
      "vi": "Hôm nay tôi rất vui."
    }
  },
  {
    "id": "greetings-13",
    "topic": "greetings",
    "zh": "最近",
    "zhTrad": "最近",
    "py": "zuìjìn",
    "pos": "Danh từ",
    "vi": "gần đây, dạo này",
    "ex": {
      "zh": "你最近怎么样？",
      "zhTrad": "你最近怎麼樣？",
      "py": "nǐ zuì jìn zěn me yàng?",
      "vi": "Dạo này bạn thế nào?"
    }
  },
  {
    "id": "greetings-14",
    "topic": "greetings",
    "zh": "怎么样",
    "zhTrad": "怎麼樣",
    "py": "zěnmeyàng",
    "pos": "Đại từ",
    "vi": "thế nào",
    "ex": {
      "zh": "你身体怎么样？",
      "zhTrad": "你身體怎麼樣？",
      "py": "nǐ shēn tǐ zěn me yàng?",
      "vi": "Sức khỏe của bạn thế nào?"
    }
  },
  {
    "id": "self-01",
    "topic": "self",
    "zh": "我",
    "zhTrad": "我",
    "py": "wǒ",
    "pos": "Đại từ",
    "vi": "tôi",
    "ex": {
      "zh": "我是越南人。",
      "zhTrad": "我是越南人。",
      "py": "wǒ shì Yuè nán rén.",
      "vi": "Tôi là người Việt Nam."
    }
  },
  {
    "id": "self-02",
    "topic": "self",
    "zh": "你",
    "zhTrad": "你",
    "py": "nǐ",
    "pos": "Đại từ",
    "vi": "bạn, anh, chị",
    "ex": {
      "zh": "你是哪国人？",
      "zhTrad": "你是哪國人？",
      "py": "nǐ shì nǎ guó rén?",
      "vi": "Bạn là người nước nào?"
    }
  },
  {
    "id": "self-03",
    "topic": "self",
    "zh": "叫",
    "zhTrad": "叫",
    "py": "jiào",
    "pos": "Động từ",
    "vi": "tên là; gọi",
    "ex": {
      "zh": "你叫什么名字？",
      "zhTrad": "你叫什麼名字？",
      "py": "nǐ jiào shén me míng zi?",
      "vi": "Bạn tên là gì?"
    }
  },
  {
    "id": "self-04",
    "topic": "self",
    "zh": "名字",
    "zhTrad": "名字",
    "py": "míngzi",
    "pos": "Danh từ",
    "vi": "tên",
    "ex": {
      "zh": "我的名字叫阿梅。",
      "zhTrad": "我的名字叫阿梅。",
      "py": "wǒ de míng zi jiào Ā Méi.",
      "vi": "Tên tôi là Mai."
    }
  },
  {
    "id": "self-05",
    "topic": "self",
    "zh": "是",
    "zhTrad": "是",
    "py": "shì",
    "pos": "Động từ",
    "vi": "là",
    "ex": {
      "zh": "她是我的朋友。",
      "zhTrad": "她是我的朋友。",
      "py": "tā shì wǒ de péng you.",
      "vi": "Cô ấy là bạn của tôi."
    }
  },
  {
    "id": "self-06",
    "topic": "self",
    "zh": "越南",
    "zhTrad": "越南",
    "py": "Yuènán",
    "pos": "Danh từ",
    "vi": "Việt Nam",
    "ex": {
      "zh": "越南的咖啡很好喝。",
      "zhTrad": "越南的咖啡很好喝。",
      "py": "Yuè nán de kā fēi hěn hǎo hē.",
      "vi": "Cà phê Việt Nam rất ngon."
    }
  },
  {
    "id": "self-07",
    "topic": "self",
    "zh": "中国",
    "zhTrad": "中國",
    "py": "Zhōngguó",
    "pos": "Danh từ",
    "vi": "Trung Quốc",
    "ex": {
      "zh": "我想去中国旅游。",
      "zhTrad": "我想去中國旅遊。",
      "py": "wǒ xiǎng qù Zhōng guó lǚ yóu.",
      "vi": "Tôi muốn đi du lịch Trung Quốc."
    }
  },
  {
    "id": "self-08",
    "topic": "self",
    "zh": "人",
    "zhTrad": "人",
    "py": "rén",
    "pos": "Danh từ",
    "vi": "người",
    "ex": {
      "zh": "你是中国人吗？",
      "zhTrad": "你是中國人嗎？",
      "py": "nǐ shì Zhōng guó rén ma?",
      "vi": "Bạn là người Trung Quốc à?"
    }
  },
  {
    "id": "self-09",
    "topic": "self",
    "zh": "住",
    "zhTrad": "住",
    "py": "zhù",
    "pos": "Động từ",
    "vi": "sống, ở",
    "ex": {
      "zh": "我住在河内。",
      "zhTrad": "我住在河內。",
      "py": "wǒ zhù zài Hé nèi.",
      "vi": "Tôi sống ở Hà Nội."
    }
  },
  {
    "id": "self-10",
    "topic": "self",
    "zh": "岁",
    "zhTrad": "歲",
    "py": "suì",
    "pos": "Lượng từ",
    "vi": "tuổi",
    "ex": {
      "zh": "我今年五十岁。",
      "zhTrad": "我今年五十歲。",
      "py": "wǒ jīn nián wǔ shí suì.",
      "vi": "Năm nay tôi năm mươi tuổi."
    }
  },
  {
    "id": "self-11",
    "topic": "self",
    "zh": "喜欢",
    "zhTrad": "喜歡",
    "py": "xǐhuan",
    "pos": "Động từ",
    "vi": "thích",
    "ex": {
      "zh": "我喜欢唱歌。",
      "zhTrad": "我喜歡唱歌。",
      "py": "wǒ xǐ huan chàng gē.",
      "vi": "Tôi thích hát."
    }
  },
  {
    "id": "self-12",
    "topic": "self",
    "zh": "学习",
    "zhTrad": "學習",
    "py": "xuéxí",
    "pos": "Động từ",
    "vi": "học, học tập",
    "ex": {
      "zh": "我在学习汉语。",
      "zhTrad": "我在學習漢語。",
      "py": "wǒ zài xué xí Hàn yǔ.",
      "vi": "Tôi đang học tiếng Trung."
    }
  },
  {
    "id": "self-13",
    "topic": "self",
    "zh": "汉语",
    "zhTrad": "漢語",
    "py": "Hànyǔ",
    "pos": "Danh từ",
    "vi": "tiếng Hán (tiếng Trung)",
    "ex": {
      "zh": "汉语很有意思。",
      "zhTrad": "漢語很有意思。",
      "py": "Hàn yǔ hěn yǒu yì si.",
      "vi": "Tiếng Trung rất thú vị."
    }
  },
  {
    "id": "self-14",
    "topic": "self",
    "zh": "会",
    "zhTrad": "會",
    "py": "huì",
    "pos": "Động từ",
    "vi": "biết (làm gì)",
    "ex": {
      "zh": "我会说一点儿汉语。",
      "zhTrad": "我會說一點兒漢語。",
      "py": "wǒ huì shuō yì diǎnr Hàn yǔ.",
      "vi": "Tôi biết nói một chút tiếng Trung."
    }
  },
  {
    "id": "self-15",
    "topic": "self",
    "zh": "说",
    "zhTrad": "說",
    "py": "shuō",
    "pos": "Động từ",
    "vi": "nói",
    "ex": {
      "zh": "请你说慢一点儿。",
      "zhTrad": "請你說慢一點兒。",
      "py": "qǐng nǐ shuō màn yì diǎnr.",
      "vi": "Bạn nói chậm một chút nhé."
    }
  },
  {
    "id": "self-16",
    "topic": "self",
    "zh": "朋友",
    "zhTrad": "朋友",
    "py": "péngyou",
    "pos": "Danh từ",
    "vi": "bạn bè",
    "ex": {
      "zh": "他是我的好朋友。",
      "zhTrad": "他是我的好朋友。",
      "py": "tā shì wǒ de hǎo péng you.",
      "vi": "Anh ấy là bạn tốt của tôi."
    }
  },
  {
    "id": "family-01",
    "topic": "family",
    "zh": "家",
    "zhTrad": "家",
    "py": "jiā",
    "pos": "Danh từ",
    "vi": "nhà, gia đình",
    "ex": {
      "zh": "我家有五口人。",
      "zhTrad": "我家有五口人。",
      "py": "wǒ jiā yǒu wǔ kǒu rén.",
      "vi": "Nhà tôi có năm người."
    }
  },
  {
    "id": "family-02",
    "topic": "family",
    "zh": "爸爸",
    "zhTrad": "爸爸",
    "py": "bàba",
    "pos": "Danh từ",
    "vi": "bố",
    "ex": {
      "zh": "我爸爸七十岁了。",
      "zhTrad": "我爸爸七十歲了。",
      "py": "wǒ bà ba qī shí suì le.",
      "vi": "Bố tôi bảy mươi tuổi rồi."
    }
  },
  {
    "id": "family-03",
    "topic": "family",
    "zh": "妈妈",
    "zhTrad": "媽媽",
    "py": "māma",
    "pos": "Danh từ",
    "vi": "mẹ",
    "ex": {
      "zh": "我妈妈做的菜很好吃。",
      "zhTrad": "我媽媽做的菜很好吃。",
      "py": "wǒ mā ma zuò de cài hěn hǎo chī.",
      "vi": "Món mẹ tôi nấu rất ngon."
    }
  },
  {
    "id": "family-04",
    "topic": "family",
    "zh": "丈夫",
    "zhTrad": "丈夫",
    "py": "zhàngfu",
    "pos": "Danh từ",
    "vi": "chồng",
    "ex": {
      "zh": "我丈夫是老师。",
      "zhTrad": "我丈夫是老師。",
      "py": "wǒ zhàng fu shì lǎo shī.",
      "vi": "Chồng tôi là giáo viên."
    }
  },
  {
    "id": "family-05",
    "topic": "family",
    "zh": "妻子",
    "zhTrad": "妻子",
    "py": "qīzi",
    "pos": "Danh từ",
    "vi": "vợ",
    "ex": {
      "zh": "他妻子在医院工作。",
      "zhTrad": "他妻子在醫院工作。",
      "py": "tā qī zi zài yī yuàn gōng zuò.",
      "vi": "Vợ anh ấy làm việc ở bệnh viện."
    }
  },
  {
    "id": "family-06",
    "topic": "family",
    "zh": "儿子",
    "zhTrad": "兒子",
    "py": "érzi",
    "pos": "Danh từ",
    "vi": "con trai",
    "ex": {
      "zh": "我儿子在胡志明市工作。",
      "zhTrad": "我兒子在胡志明市工作。",
      "py": "wǒ ér zi zài Hú zhì míng shì gōng zuò.",
      "vi": "Con trai tôi làm việc ở TP. Hồ Chí Minh."
    }
  },
  {
    "id": "family-07",
    "topic": "family",
    "zh": "女儿",
    "zhTrad": "女兒",
    "py": "nǚ'ér",
    "pos": "Danh từ",
    "vi": "con gái",
    "ex": {
      "zh": "我女儿今年二十五岁。",
      "zhTrad": "我女兒今年二十五歲。",
      "py": "wǒ nǚ ér jīn nián èr shí wǔ suì.",
      "vi": "Con gái tôi năm nay hai mươi lăm tuổi."
    }
  },
  {
    "id": "family-08",
    "topic": "family",
    "zh": "孩子",
    "zhTrad": "孩子",
    "py": "háizi",
    "pos": "Danh từ",
    "vi": "con, trẻ con",
    "ex": {
      "zh": "你有几个孩子？",
      "zhTrad": "你有幾個孩子？",
      "py": "nǐ yǒu jǐ gè hái zi?",
      "vi": "Bạn có mấy đứa con?"
    }
  },
  {
    "id": "family-09",
    "topic": "family",
    "zh": "哥哥",
    "zhTrad": "哥哥",
    "py": "gēge",
    "pos": "Danh từ",
    "vi": "anh trai",
    "ex": {
      "zh": "我哥哥住在海防。",
      "zhTrad": "我哥哥住在海防。",
      "py": "wǒ gē ge zhù zài Hǎi fáng.",
      "vi": "Anh trai tôi sống ở Hải Phòng."
    }
  },
  {
    "id": "family-10",
    "topic": "family",
    "zh": "姐姐",
    "zhTrad": "姐姐",
    "py": "jiějie",
    "pos": "Danh từ",
    "vi": "chị gái",
    "ex": {
      "zh": "我姐姐喜欢做菜。",
      "zhTrad": "我姐姐喜歡做菜。",
      "py": "wǒ jiě jie xǐ huan zuò cài.",
      "vi": "Chị gái tôi thích nấu ăn."
    }
  },
  {
    "id": "family-11",
    "topic": "family",
    "zh": "弟弟",
    "zhTrad": "弟弟",
    "py": "dìdi",
    "pos": "Danh từ",
    "vi": "em trai",
    "ex": {
      "zh": "我弟弟比我小三岁。",
      "zhTrad": "我弟弟比我小三歲。",
      "py": "wǒ dì di bǐ wǒ xiǎo sān suì.",
      "vi": "Em trai tôi nhỏ hơn tôi ba tuổi."
    }
  },
  {
    "id": "family-12",
    "topic": "family",
    "zh": "妹妹",
    "zhTrad": "妹妹",
    "py": "mèimei",
    "pos": "Danh từ",
    "vi": "em gái",
    "ex": {
      "zh": "我妹妹很漂亮。",
      "zhTrad": "我妹妹很漂亮。",
      "py": "wǒ mèi mei hěn piào liang.",
      "vi": "Em gái tôi rất xinh."
    }
  },
  {
    "id": "family-13",
    "topic": "family",
    "zh": "孙子",
    "zhTrad": "孫子",
    "py": "sūnzi",
    "pos": "Danh từ",
    "vi": "cháu nội (trai)",
    "ex": {
      "zh": "我孙子三岁了。",
      "zhTrad": "我孫子三歲了。",
      "py": "wǒ sūn zi sān suì le.",
      "vi": "Cháu trai tôi ba tuổi rồi."
    }
  },
  {
    "id": "family-14",
    "topic": "family",
    "zh": "口",
    "zhTrad": "口",
    "py": "kǒu",
    "pos": "Lượng từ",
    "vi": "(lượng từ đếm người trong nhà)",
    "ex": {
      "zh": "你家有几口人？",
      "zhTrad": "你家有幾口人？",
      "py": "nǐ jiā yǒu jǐ kǒu rén?",
      "vi": "Nhà bạn có mấy người?"
    }
  },
  {
    "id": "family-15",
    "topic": "family",
    "zh": "和",
    "zhTrad": "和",
    "py": "hé",
    "pos": "Liên từ",
    "vi": "và, với",
    "ex": {
      "zh": "我和我丈夫一起去。",
      "zhTrad": "我和我丈夫一起去。",
      "py": "wǒ hé wǒ zhàng fu yì qǐ qù.",
      "vi": "Tôi và chồng tôi cùng đi."
    }
  },
  {
    "id": "numbers-01",
    "topic": "numbers",
    "zh": "一",
    "zhTrad": "一",
    "py": "yī",
    "pos": "Số từ",
    "vi": "một",
    "ex": {
      "zh": "我有一个女儿。",
      "zhTrad": "我有一個女兒。",
      "py": "wǒ yǒu yí gè nǚ ér.",
      "vi": "Tôi có một con gái."
    }
  },
  {
    "id": "numbers-02",
    "topic": "numbers",
    "zh": "二",
    "zhTrad": "二",
    "py": "èr",
    "pos": "Số từ",
    "vi": "hai (khi đếm số)",
    "ex": {
      "zh": "我的生日在二月。",
      "zhTrad": "我的生日在二月。",
      "py": "wǒ de shēng rì zài èr yuè.",
      "vi": "Sinh nhật tôi vào tháng hai."
    }
  },
  {
    "id": "numbers-03",
    "topic": "numbers",
    "zh": "两",
    "zhTrad": "兩",
    "py": "liǎng",
    "pos": "Số từ",
    "vi": "hai (đứng trước lượng từ)",
    "ex": {
      "zh": "我有两个孩子。",
      "zhTrad": "我有兩個孩子。",
      "py": "wǒ yǒu liǎng gè hái zi.",
      "vi": "Tôi có hai đứa con."
    }
  },
  {
    "id": "numbers-04",
    "topic": "numbers",
    "zh": "三",
    "zhTrad": "三",
    "py": "sān",
    "pos": "Số từ",
    "vi": "ba",
    "ex": {
      "zh": "我们三个人一起吃饭。",
      "zhTrad": "我們三個人一起吃飯。",
      "py": "wǒ men sān gè rén yì qǐ chī fàn.",
      "vi": "Ba người chúng tôi cùng ăn cơm."
    }
  },
  {
    "id": "numbers-05",
    "topic": "numbers",
    "zh": "四",
    "zhTrad": "四",
    "py": "sì",
    "pos": "Số từ",
    "vi": "bốn",
    "ex": {
      "zh": "我家住在四楼。",
      "zhTrad": "我家住在四樓。",
      "py": "wǒ jiā zhù zài sì lóu.",
      "vi": "Nhà tôi ở tầng bốn."
    }
  },
  {
    "id": "numbers-06",
    "topic": "numbers",
    "zh": "五",
    "zhTrad": "五",
    "py": "wǔ",
    "pos": "Số từ",
    "vi": "năm",
    "ex": {
      "zh": "五块钱一斤。",
      "zhTrad": "五塊錢一斤。",
      "py": "wǔ kuài qián yì jīn.",
      "vi": "Năm đồng một cân."
    }
  },
  {
    "id": "numbers-07",
    "topic": "numbers",
    "zh": "六",
    "zhTrad": "六",
    "py": "liù",
    "pos": "Số từ",
    "vi": "sáu",
    "ex": {
      "zh": "我早上六点起床。",
      "zhTrad": "我早上六點起床。",
      "py": "wǒ zǎo shang liù diǎn qǐ chuáng.",
      "vi": "Tôi dậy lúc sáu giờ sáng."
    }
  },
  {
    "id": "numbers-08",
    "topic": "numbers",
    "zh": "七",
    "zhTrad": "七",
    "py": "qī",
    "pos": "Số từ",
    "vi": "bảy",
    "ex": {
      "zh": "一个星期有七天。",
      "zhTrad": "一個星期有七天。",
      "py": "yí gè xīng qī yǒu qī tiān.",
      "vi": "Một tuần có bảy ngày."
    }
  },
  {
    "id": "numbers-09",
    "topic": "numbers",
    "zh": "八",
    "zhTrad": "八",
    "py": "bā",
    "pos": "Số từ",
    "vi": "tám",
    "ex": {
      "zh": "我八点去上班。",
      "zhTrad": "我八點去上班。",
      "py": "wǒ bā diǎn qù shàng bān.",
      "vi": "Tôi đi làm lúc tám giờ."
    }
  },
  {
    "id": "numbers-10",
    "topic": "numbers",
    "zh": "九",
    "zhTrad": "九",
    "py": "jiǔ",
    "pos": "Số từ",
    "vi": "chín",
    "ex": {
      "zh": "现在九点半。",
      "zhTrad": "現在九點半。",
      "py": "xiàn zài jiǔ diǎn bàn.",
      "vi": "Bây giờ là chín giờ rưỡi."
    }
  },
  {
    "id": "numbers-11",
    "topic": "numbers",
    "zh": "十",
    "zhTrad": "十",
    "py": "shí",
    "pos": "Số từ",
    "vi": "mười",
    "ex": {
      "zh": "我学了十个汉字。",
      "zhTrad": "我學了十個漢字。",
      "py": "wǒ xué le shí gè Hàn zì.",
      "vi": "Tôi đã học mười chữ Hán."
    }
  },
  {
    "id": "numbers-12",
    "topic": "numbers",
    "zh": "百",
    "zhTrad": "百",
    "py": "bǎi",
    "pos": "Số từ",
    "vi": "trăm",
    "ex": {
      "zh": "这件衣服两百块。",
      "zhTrad": "這件衣服兩百塊。",
      "py": "zhè jiàn yī fu liǎng bǎi kuài.",
      "vi": "Chiếc áo này hai trăm đồng."
    }
  },
  {
    "id": "numbers-13",
    "topic": "numbers",
    "zh": "几",
    "zhTrad": "幾",
    "py": "jǐ",
    "pos": "Đại từ",
    "vi": "mấy (hỏi số lượng nhỏ)",
    "ex": {
      "zh": "现在几点？",
      "zhTrad": "現在幾點？",
      "py": "xiàn zài jǐ diǎn?",
      "vi": "Bây giờ là mấy giờ?"
    }
  },
  {
    "id": "numbers-14",
    "topic": "numbers",
    "zh": "多少",
    "zhTrad": "多少",
    "py": "duōshao",
    "pos": "Đại từ",
    "vi": "bao nhiêu",
    "ex": {
      "zh": "这个多少钱？",
      "zhTrad": "這個多少錢？",
      "py": "zhè ge duō shao qián?",
      "vi": "Cái này bao nhiêu tiền?"
    }
  },
  {
    "id": "numbers-15",
    "topic": "numbers",
    "zh": "个",
    "zhTrad": "個",
    "py": "gè",
    "pos": "Lượng từ",
    "vi": "cái, chiếc (lượng từ chung)",
    "ex": {
      "zh": "我想买三个苹果。",
      "zhTrad": "我想買三個蘋果。",
      "py": "wǒ xiǎng mǎi sān gè píng guǒ.",
      "vi": "Tôi muốn mua ba quả táo."
    }
  },
  {
    "id": "numbers-16",
    "topic": "numbers",
    "zh": "号码",
    "zhTrad": "號碼",
    "py": "hàomǎ",
    "pos": "Danh từ",
    "vi": "số (điện thoại, phòng…)",
    "ex": {
      "zh": "你的电话号码是多少？",
      "zhTrad": "你的電話號碼是多少？",
      "py": "nǐ de diàn huà hào mǎ shì duō shao?",
      "vi": "Số điện thoại của bạn là bao nhiêu?"
    }
  },
  {
    "id": "time-01",
    "topic": "time",
    "zh": "今天",
    "zhTrad": "今天",
    "py": "jīntiān",
    "pos": "Danh từ",
    "vi": "hôm nay",
    "ex": {
      "zh": "今天星期几？",
      "zhTrad": "今天星期幾？",
      "py": "jīn tiān xīng qī jǐ?",
      "vi": "Hôm nay thứ mấy?"
    }
  },
  {
    "id": "time-02",
    "topic": "time",
    "zh": "明天",
    "zhTrad": "明天",
    "py": "míngtiān",
    "pos": "Danh từ",
    "vi": "ngày mai",
    "ex": {
      "zh": "明天我们去公园吧。",
      "zhTrad": "明天我們去公園吧。",
      "py": "míng tiān wǒ men qù gōng yuán ba.",
      "vi": "Ngày mai chúng ta đi công viên nhé."
    }
  },
  {
    "id": "time-03",
    "topic": "time",
    "zh": "昨天",
    "zhTrad": "昨天",
    "py": "zuótiān",
    "pos": "Danh từ",
    "vi": "hôm qua",
    "ex": {
      "zh": "昨天我去买菜了。",
      "zhTrad": "昨天我去買菜了。",
      "py": "zuó tiān wǒ qù mǎi cài le.",
      "vi": "Hôm qua tôi đi chợ mua thức ăn."
    }
  },
  {
    "id": "time-04",
    "topic": "time",
    "zh": "现在",
    "zhTrad": "現在",
    "py": "xiànzài",
    "pos": "Danh từ",
    "vi": "bây giờ",
    "ex": {
      "zh": "我现在在家。",
      "zhTrad": "我現在在家。",
      "py": "wǒ xiàn zài zài jiā.",
      "vi": "Bây giờ tôi đang ở nhà."
    }
  },
  {
    "id": "time-05",
    "topic": "time",
    "zh": "点",
    "zhTrad": "點",
    "py": "diǎn",
    "pos": "Lượng từ",
    "vi": "giờ (chỉ thời gian)",
    "ex": {
      "zh": "我七点吃早饭。",
      "zhTrad": "我七點吃早飯。",
      "py": "wǒ qī diǎn chī zǎo fàn.",
      "vi": "Tôi ăn sáng lúc bảy giờ."
    }
  },
  {
    "id": "time-06",
    "topic": "time",
    "zh": "分钟",
    "zhTrad": "分鐘",
    "py": "fēnzhōng",
    "pos": "Danh từ",
    "vi": "phút",
    "ex": {
      "zh": "请等我五分钟。",
      "zhTrad": "請等我五分鐘。",
      "py": "qǐng děng wǒ wǔ fēn zhōng.",
      "vi": "Xin đợi tôi năm phút."
    }
  },
  {
    "id": "time-07",
    "topic": "time",
    "zh": "早上",
    "zhTrad": "早上",
    "py": "zǎoshang",
    "pos": "Danh từ",
    "vi": "buổi sáng",
    "ex": {
      "zh": "我早上去散步。",
      "zhTrad": "我早上去散步。",
      "py": "wǒ zǎo shang qù sàn bù.",
      "vi": "Buổi sáng tôi đi dạo."
    }
  },
  {
    "id": "time-08",
    "topic": "time",
    "zh": "晚上",
    "zhTrad": "晚上",
    "py": "wǎnshang",
    "pos": "Danh từ",
    "vi": "buổi tối",
    "ex": {
      "zh": "晚上我看电视。",
      "zhTrad": "晚上我看電視。",
      "py": "wǎn shang wǒ kàn diàn shì.",
      "vi": "Buổi tối tôi xem tivi."
    }
  },
  {
    "id": "time-09",
    "topic": "time",
    "zh": "星期",
    "zhTrad": "星期",
    "py": "xīngqī",
    "pos": "Danh từ",
    "vi": "tuần; thứ (trong tuần)",
    "ex": {
      "zh": "星期六你有空吗？",
      "zhTrad": "星期六你有空嗎？",
      "py": "xīng qī liù nǐ yǒu kòng ma?",
      "vi": "Thứ bảy bạn có rảnh không?"
    }
  },
  {
    "id": "time-10",
    "topic": "time",
    "zh": "年",
    "zhTrad": "年",
    "py": "nián",
    "pos": "Danh từ",
    "vi": "năm",
    "ex": {
      "zh": "我学汉语一年了。",
      "zhTrad": "我學漢語一年了。",
      "py": "wǒ xué Hàn yǔ yì nián le.",
      "vi": "Tôi học tiếng Trung được một năm rồi."
    }
  },
  {
    "id": "time-11",
    "topic": "time",
    "zh": "月",
    "zhTrad": "月",
    "py": "yuè",
    "pos": "Danh từ",
    "vi": "tháng",
    "ex": {
      "zh": "下个月我去中国。",
      "zhTrad": "下個月我去中國。",
      "py": "xià gè yuè wǒ qù Zhōng guó.",
      "vi": "Tháng sau tôi đi Trung Quốc."
    }
  },
  {
    "id": "time-12",
    "topic": "time",
    "zh": "天气",
    "zhTrad": "天氣",
    "py": "tiānqì",
    "pos": "Danh từ",
    "vi": "thời tiết",
    "ex": {
      "zh": "今天天气很好。",
      "zhTrad": "今天天氣很好。",
      "py": "jīn tiān tiān qì hěn hǎo.",
      "vi": "Hôm nay thời tiết rất đẹp."
    }
  },
  {
    "id": "time-13",
    "topic": "time",
    "zh": "热",
    "zhTrad": "熱",
    "py": "rè",
    "pos": "Tính từ",
    "vi": "nóng",
    "ex": {
      "zh": "河内的夏天很热。",
      "zhTrad": "河內的夏天很熱。",
      "py": "Hé nèi de xià tiān hěn rè.",
      "vi": "Mùa hè ở Hà Nội rất nóng."
    }
  },
  {
    "id": "time-14",
    "topic": "time",
    "zh": "冷",
    "zhTrad": "冷",
    "py": "lěng",
    "pos": "Tính từ",
    "vi": "lạnh",
    "ex": {
      "zh": "今天有点儿冷。",
      "zhTrad": "今天有點兒冷。",
      "py": "jīn tiān yǒu diǎnr lěng.",
      "vi": "Hôm nay hơi lạnh."
    }
  },
  {
    "id": "time-15",
    "topic": "time",
    "zh": "下雨",
    "zhTrad": "下雨",
    "py": "xià yǔ",
    "pos": "Động từ",
    "vi": "mưa",
    "ex": {
      "zh": "外面下雨了。",
      "zhTrad": "外面下雨了。",
      "py": "wài miàn xià yǔ le.",
      "vi": "Bên ngoài mưa rồi."
    }
  },
  {
    "id": "time-16",
    "topic": "time",
    "zh": "有空",
    "zhTrad": "有空",
    "py": "yǒu kòng",
    "pos": "Cụm từ",
    "vi": "rảnh rỗi",
    "ex": {
      "zh": "你明天有空吗？",
      "zhTrad": "你明天有空嗎？",
      "py": "nǐ míng tiān yǒu kòng ma?",
      "vi": "Ngày mai bạn có rảnh không?"
    }
  },
  {
    "id": "colors-01",
    "topic": "colors",
    "zh": "颜色",
    "zhTrad": "顏色",
    "py": "yánsè",
    "pos": "Danh từ",
    "vi": "màu sắc",
    "ex": {
      "zh": "你喜欢什么颜色？",
      "zhTrad": "你喜歡什麼顏色？",
      "py": "nǐ xǐ huan shén me yán sè?",
      "vi": "Bạn thích màu gì?"
    }
  },
  {
    "id": "colors-02",
    "topic": "colors",
    "zh": "红色",
    "zhTrad": "紅色",
    "py": "hóngsè",
    "pos": "Danh từ",
    "vi": "màu đỏ",
    "ex": {
      "zh": "我喜欢红色的衣服。",
      "zhTrad": "我喜歡紅色的衣服。",
      "py": "wǒ xǐ huan hóng sè de yī fu.",
      "vi": "Tôi thích quần áo màu đỏ."
    }
  },
  {
    "id": "colors-03",
    "topic": "colors",
    "zh": "黄色",
    "zhTrad": "黃色",
    "py": "huángsè",
    "pos": "Danh từ",
    "vi": "màu vàng",
    "ex": {
      "zh": "香蕉是黄色的。",
      "zhTrad": "香蕉是黃色的。",
      "py": "xiāng jiāo shì huáng sè de.",
      "vi": "Quả chuối có màu vàng."
    }
  },
  {
    "id": "colors-04",
    "topic": "colors",
    "zh": "绿色",
    "zhTrad": "綠色",
    "py": "lǜsè",
    "pos": "Danh từ",
    "vi": "màu xanh lá",
    "ex": {
      "zh": "这件绿色的很好看。",
      "zhTrad": "這件綠色的很好看。",
      "py": "zhè jiàn lǜ sè de hěn hǎo kàn.",
      "vi": "Chiếc màu xanh lá này rất đẹp."
    }
  },
  {
    "id": "colors-05",
    "topic": "colors",
    "zh": "蓝色",
    "zhTrad": "藍色",
    "py": "lánsè",
    "pos": "Danh từ",
    "vi": "màu xanh dương",
    "ex": {
      "zh": "天空是蓝色的。",
      "zhTrad": "天空是藍色的。",
      "py": "tiān kōng shì lán sè de.",
      "vi": "Bầu trời màu xanh dương."
    }
  },
  {
    "id": "colors-06",
    "topic": "colors",
    "zh": "白色",
    "zhTrad": "白色",
    "py": "báisè",
    "pos": "Danh từ",
    "vi": "màu trắng",
    "ex": {
      "zh": "我想买一件白色的衬衫。",
      "zhTrad": "我想買一件白色的襯衫。",
      "py": "wǒ xiǎng mǎi yí jiàn bái sè de chèn shān.",
      "vi": "Tôi muốn mua một chiếc áo sơ mi trắng."
    }
  },
  {
    "id": "colors-07",
    "topic": "colors",
    "zh": "黑色",
    "zhTrad": "黑色",
    "py": "hēisè",
    "pos": "Danh từ",
    "vi": "màu đen",
    "ex": {
      "zh": "他穿黑色的裤子。",
      "zhTrad": "他穿黑色的褲子。",
      "py": "tā chuān hēi sè de kù zi.",
      "vi": "Anh ấy mặc quần màu đen."
    }
  },
  {
    "id": "colors-08",
    "topic": "colors",
    "zh": "粉色",
    "zhTrad": "粉色",
    "py": "fěnsè",
    "pos": "Danh từ",
    "vi": "màu hồng",
    "ex": {
      "zh": "我孙女喜欢粉色。",
      "zhTrad": "我孫女喜歡粉色。",
      "py": "wǒ sūn nǚ xǐ huan fěn sè.",
      "vi": "Cháu gái tôi thích màu hồng."
    }
  },
  {
    "id": "colors-09",
    "topic": "colors",
    "zh": "紫色",
    "zhTrad": "紫色",
    "py": "zǐsè",
    "pos": "Danh từ",
    "vi": "màu tím",
    "ex": {
      "zh": "紫色的花很漂亮。",
      "zhTrad": "紫色的花很漂亮。",
      "py": "zǐ sè de huā hěn piào liang.",
      "vi": "Hoa màu tím rất đẹp."
    }
  },
  {
    "id": "colors-10",
    "topic": "colors",
    "zh": "灰色",
    "zhTrad": "灰色",
    "py": "huīsè",
    "pos": "Danh từ",
    "vi": "màu xám",
    "ex": {
      "zh": "这条灰色的围巾很暖和。",
      "zhTrad": "這條灰色的圍巾很暖和。",
      "py": "zhè tiáo huī sè de wéi jīn hěn nuǎn huo.",
      "vi": "Chiếc khăn quàng màu xám này rất ấm."
    }
  },
  {
    "id": "colors-11",
    "topic": "colors",
    "zh": "深",
    "zhTrad": "深",
    "py": "shēn",
    "pos": "Tính từ",
    "vi": "đậm (màu)",
    "ex": {
      "zh": "有没有深一点儿的颜色？",
      "zhTrad": "有沒有深一點兒的顏色？",
      "py": "yǒu méi yǒu shēn yì diǎnr de yán sè?",
      "vi": "Có màu đậm hơn một chút không?"
    }
  },
  {
    "id": "colors-12",
    "topic": "colors",
    "zh": "浅",
    "zhTrad": "淺",
    "py": "qiǎn",
    "pos": "Tính từ",
    "vi": "nhạt (màu)",
    "ex": {
      "zh": "我喜欢浅蓝色。",
      "zhTrad": "我喜歡淺藍色。",
      "py": "wǒ xǐ huan qiǎn lán sè.",
      "vi": "Tôi thích màu xanh nhạt."
    }
  },
  {
    "id": "colors-13",
    "topic": "colors",
    "zh": "好看",
    "zhTrad": "好看",
    "py": "hǎokàn",
    "pos": "Tính từ",
    "vi": "đẹp, ưa nhìn",
    "ex": {
      "zh": "这件衣服真好看！",
      "zhTrad": "這件衣服真好看！",
      "py": "zhè jiàn yī fu zhēn hǎo kàn!",
      "vi": "Bộ quần áo này đẹp quá!"
    }
  },
  {
    "id": "food-01",
    "topic": "food",
    "zh": "吃",
    "zhTrad": "吃",
    "py": "chī",
    "pos": "Động từ",
    "vi": "ăn",
    "ex": {
      "zh": "你吃饭了吗？",
      "zhTrad": "你吃飯了嗎？",
      "py": "nǐ chī fàn le ma?",
      "vi": "Bạn ăn cơm chưa?"
    }
  },
  {
    "id": "food-02",
    "topic": "food",
    "zh": "喝",
    "zhTrad": "喝",
    "py": "hē",
    "pos": "Động từ",
    "vi": "uống",
    "ex": {
      "zh": "我每天都喝绿茶。",
      "zhTrad": "我每天都喝綠茶。",
      "py": "wǒ měi tiān dōu hē lǜ chá.",
      "vi": "Ngày nào tôi cũng uống trà xanh."
    }
  },
  {
    "id": "food-03",
    "topic": "food",
    "zh": "饭",
    "zhTrad": "飯",
    "py": "fàn",
    "pos": "Danh từ",
    "vi": "cơm; bữa ăn",
    "ex": {
      "zh": "我们一起吃饭吧。",
      "zhTrad": "我們一起吃飯吧。",
      "py": "wǒ men yì qǐ chī fàn ba.",
      "vi": "Chúng ta cùng ăn cơm nhé."
    }
  },
  {
    "id": "food-04",
    "topic": "food",
    "zh": "米饭",
    "zhTrad": "米飯",
    "py": "mǐfàn",
    "pos": "Danh từ",
    "vi": "cơm (gạo)",
    "ex": {
      "zh": "请给我一碗米饭。",
      "zhTrad": "請給我一碗米飯。",
      "py": "qǐng gěi wǒ yì wǎn mǐ fàn.",
      "vi": "Cho tôi một bát cơm."
    }
  },
  {
    "id": "food-05",
    "topic": "food",
    "zh": "面条",
    "zhTrad": "麵條",
    "py": "miàntiáo",
    "pos": "Danh từ",
    "vi": "mì sợi",
    "ex": {
      "zh": "我早上喜欢吃面条。",
      "zhTrad": "我早上喜歡吃麵條。",
      "py": "wǒ zǎo shang xǐ huan chī miàn tiáo.",
      "vi": "Buổi sáng tôi thích ăn mì."
    }
  },
  {
    "id": "food-06",
    "topic": "food",
    "zh": "茶",
    "zhTrad": "茶",
    "py": "chá",
    "pos": "Danh từ",
    "vi": "trà",
    "ex": {
      "zh": "请喝茶。",
      "zhTrad": "請喝茶。",
      "py": "qǐng hē chá.",
      "vi": "Mời uống trà."
    }
  },
  {
    "id": "food-07",
    "topic": "food",
    "zh": "水",
    "zhTrad": "水",
    "py": "shuǐ",
    "pos": "Danh từ",
    "vi": "nước",
    "ex": {
      "zh": "我想喝一杯水。",
      "zhTrad": "我想喝一杯水。",
      "py": "wǒ xiǎng hē yì bēi shuǐ.",
      "vi": "Tôi muốn uống một cốc nước."
    }
  },
  {
    "id": "food-08",
    "topic": "food",
    "zh": "咖啡",
    "zhTrad": "咖啡",
    "py": "kāfēi",
    "pos": "Danh từ",
    "vi": "cà phê",
    "ex": {
      "zh": "越南咖啡很有名。",
      "zhTrad": "越南咖啡很有名。",
      "py": "Yuè nán kā fēi hěn yǒu míng.",
      "vi": "Cà phê Việt Nam rất nổi tiếng."
    }
  },
  {
    "id": "food-09",
    "topic": "food",
    "zh": "鸡肉",
    "zhTrad": "雞肉",
    "py": "jīròu",
    "pos": "Danh từ",
    "vi": "thịt gà",
    "ex": {
      "zh": "我很喜欢吃鸡肉。",
      "zhTrad": "我很喜歡吃雞肉。",
      "py": "wǒ hěn xǐ huan chī jī ròu.",
      "vi": "Tôi rất thích ăn thịt gà."
    }
  },
  {
    "id": "food-10",
    "topic": "food",
    "zh": "鱼",
    "zhTrad": "魚",
    "py": "yú",
    "pos": "Danh từ",
    "vi": "cá",
    "ex": {
      "zh": "这条鱼很新鲜。",
      "zhTrad": "這條魚很新鮮。",
      "py": "zhè tiáo yú hěn xīn xiān.",
      "vi": "Con cá này rất tươi."
    }
  },
  {
    "id": "food-11",
    "topic": "food",
    "zh": "好吃",
    "zhTrad": "好吃",
    "py": "hǎochī",
    "pos": "Tính từ",
    "vi": "ngon (đồ ăn)",
    "ex": {
      "zh": "这个菜很好吃。",
      "zhTrad": "這個菜很好吃。",
      "py": "zhè ge cài hěn hǎo chī.",
      "vi": "Món này rất ngon."
    }
  },
  {
    "id": "food-12",
    "topic": "food",
    "zh": "辣",
    "zhTrad": "辣",
    "py": "là",
    "pos": "Tính từ",
    "vi": "cay",
    "ex": {
      "zh": "这个菜辣不辣？",
      "zhTrad": "這個菜辣不辣？",
      "py": "zhè ge cài là bu là?",
      "vi": "Món này có cay không?"
    }
  },
  {
    "id": "food-13",
    "topic": "food",
    "zh": "甜",
    "zhTrad": "甜",
    "py": "tián",
    "pos": "Tính từ",
    "vi": "ngọt",
    "ex": {
      "zh": "这个水果很甜。",
      "zhTrad": "這個水果很甜。",
      "py": "zhè ge shuǐ guǒ hěn tián.",
      "vi": "Loại quả này rất ngọt."
    }
  },
  {
    "id": "food-14",
    "topic": "food",
    "zh": "饿",
    "zhTrad": "餓",
    "py": "è",
    "pos": "Tính từ",
    "vi": "đói",
    "ex": {
      "zh": "我饿了，我们去吃饭吧。",
      "zhTrad": "我餓了，我們去吃飯吧。",
      "py": "wǒ è le, wǒ men qù chī fàn ba.",
      "vi": "Tôi đói rồi, chúng ta đi ăn cơm thôi."
    }
  },
  {
    "id": "food-15",
    "topic": "food",
    "zh": "渴",
    "zhTrad": "渴",
    "py": "kě",
    "pos": "Tính từ",
    "vi": "khát",
    "ex": {
      "zh": "你渴吗？喝点儿水吧。",
      "zhTrad": "你渴嗎？喝點兒水吧。",
      "py": "nǐ kě ma? hē diǎnr shuǐ ba.",
      "vi": "Bạn có khát không? Uống chút nước đi."
    }
  },
  {
    "id": "food-16",
    "topic": "food",
    "zh": "早饭",
    "zhTrad": "早飯",
    "py": "zǎofàn",
    "pos": "Danh từ",
    "vi": "bữa sáng",
    "ex": {
      "zh": "你吃早饭了吗？",
      "zhTrad": "你吃早飯了嗎？",
      "py": "nǐ chī zǎo fàn le ma?",
      "vi": "Bạn ăn sáng chưa?"
    }
  },
  {
    "id": "market-01",
    "topic": "market",
    "zh": "买菜",
    "zhTrad": "買菜",
    "py": "mǎi cài",
    "pos": "Động từ",
    "vi": "đi chợ mua thức ăn",
    "ex": {
      "zh": "我每天早上去买菜。",
      "zhTrad": "我每天早上去買菜。",
      "py": "wǒ měi tiān zǎo shang qù mǎi cài.",
      "vi": "Sáng nào tôi cũng đi chợ."
    }
  },
  {
    "id": "market-02",
    "topic": "market",
    "zh": "菜",
    "zhTrad": "菜",
    "py": "cài",
    "pos": "Danh từ",
    "vi": "rau; món ăn",
    "ex": {
      "zh": "今天的菜很新鲜。",
      "zhTrad": "今天的菜很新鮮。",
      "py": "jīn tiān de cài hěn xīn xiān.",
      "vi": "Rau hôm nay rất tươi."
    }
  },
  {
    "id": "market-03",
    "topic": "market",
    "zh": "市场",
    "zhTrad": "市場",
    "py": "shìchǎng",
    "pos": "Danh từ",
    "vi": "chợ",
    "ex": {
      "zh": "市场离我家很近。",
      "zhTrad": "市場離我家很近。",
      "py": "shì chǎng lí wǒ jiā hěn jìn.",
      "vi": "Chợ cách nhà tôi rất gần."
    }
  },
  {
    "id": "market-04",
    "topic": "market",
    "zh": "斤",
    "zhTrad": "斤",
    "py": "jīn",
    "pos": "Lượng từ",
    "vi": "cân (= nửa ký)",
    "ex": {
      "zh": "西红柿多少钱一斤？",
      "zhTrad": "西紅柿多少錢一斤？",
      "py": "xī hóng shì duō shao qián yì jīn?",
      "vi": "Cà chua bao nhiêu tiền một cân?"
    }
  },
  {
    "id": "market-05",
    "topic": "market",
    "zh": "块",
    "zhTrad": "塊",
    "py": "kuài",
    "pos": "Lượng từ",
    "vi": "đồng (đơn vị tiền, khẩu ngữ)",
    "ex": {
      "zh": "一共二十块。",
      "zhTrad": "一共二十塊。",
      "py": "yí gòng èr shí kuài.",
      "vi": "Tổng cộng hai mươi đồng."
    }
  },
  {
    "id": "market-06",
    "topic": "market",
    "zh": "钱",
    "zhTrad": "錢",
    "py": "qián",
    "pos": "Danh từ",
    "vi": "tiền",
    "ex": {
      "zh": "我忘了带钱。",
      "zhTrad": "我忘了帶錢。",
      "py": "wǒ wàng le dài qián.",
      "vi": "Tôi quên mang tiền rồi."
    }
  },
  {
    "id": "market-07",
    "topic": "market",
    "zh": "苹果",
    "zhTrad": "蘋果",
    "py": "píngguǒ",
    "pos": "Danh từ",
    "vi": "quả táo",
    "ex": {
      "zh": "我要两斤苹果。",
      "zhTrad": "我要兩斤蘋果。",
      "py": "wǒ yào liǎng jīn píng guǒ.",
      "vi": "Tôi lấy hai cân táo."
    }
  },
  {
    "id": "market-08",
    "topic": "market",
    "zh": "香蕉",
    "zhTrad": "香蕉",
    "py": "xiāngjiāo",
    "pos": "Danh từ",
    "vi": "quả chuối",
    "ex": {
      "zh": "香蕉怎么卖？",
      "zhTrad": "香蕉怎麼賣？",
      "py": "xiāng jiāo zěn me mài?",
      "vi": "Chuối bán thế nào?"
    }
  },
  {
    "id": "market-09",
    "topic": "market",
    "zh": "西红柿",
    "zhTrad": "西紅柿",
    "py": "xīhóngshì",
    "pos": "Danh từ",
    "vi": "cà chua",
    "ex": {
      "zh": "我想买一点儿西红柿。",
      "zhTrad": "我想買一點兒西紅柿。",
      "py": "wǒ xiǎng mǎi yì diǎnr xī hóng shì.",
      "vi": "Tôi muốn mua một ít cà chua."
    }
  },
  {
    "id": "market-10",
    "topic": "market",
    "zh": "鸡蛋",
    "zhTrad": "雞蛋",
    "py": "jīdàn",
    "pos": "Danh từ",
    "vi": "trứng gà",
    "ex": {
      "zh": "我要十个鸡蛋。",
      "zhTrad": "我要十個雞蛋。",
      "py": "wǒ yào shí gè jī dàn.",
      "vi": "Tôi lấy mười quả trứng gà."
    }
  },
  {
    "id": "market-11",
    "topic": "market",
    "zh": "猪肉",
    "zhTrad": "豬肉",
    "py": "zhūròu",
    "pos": "Danh từ",
    "vi": "thịt lợn",
    "ex": {
      "zh": "我买一斤猪肉。",
      "zhTrad": "我買一斤豬肉。",
      "py": "wǒ mǎi yì jīn zhū ròu.",
      "vi": "Tôi mua một cân thịt lợn."
    }
  },
  {
    "id": "market-12",
    "topic": "market",
    "zh": "新鲜",
    "zhTrad": "新鮮",
    "py": "xīnxiān",
    "pos": "Tính từ",
    "vi": "tươi",
    "ex": {
      "zh": "这些水果很新鲜。",
      "zhTrad": "這些水果很新鮮。",
      "py": "zhè xiē shuǐ guǒ hěn xīn xiān.",
      "vi": "Chỗ trái cây này rất tươi."
    }
  },
  {
    "id": "market-13",
    "topic": "market",
    "zh": "便宜",
    "zhTrad": "便宜",
    "py": "piányi",
    "pos": "Tính từ",
    "vi": "rẻ",
    "ex": {
      "zh": "便宜一点儿吧！",
      "zhTrad": "便宜一點兒吧！",
      "py": "pián yi yì diǎnr ba!",
      "vi": "Bớt cho một chút đi!"
    }
  },
  {
    "id": "market-14",
    "topic": "market",
    "zh": "贵",
    "zhTrad": "貴",
    "py": "guì",
    "pos": "Tính từ",
    "vi": "đắt",
    "ex": {
      "zh": "太贵了！",
      "zhTrad": "太貴了！",
      "py": "tài guì le!",
      "vi": "Đắt quá!"
    }
  },
  {
    "id": "market-15",
    "topic": "market",
    "zh": "要",
    "zhTrad": "要",
    "py": "yào",
    "pos": "Động từ",
    "vi": "muốn; lấy (khi mua)",
    "ex": {
      "zh": "我要这个。",
      "zhTrad": "我要這個。",
      "py": "wǒ yào zhè ge.",
      "vi": "Tôi lấy cái này."
    }
  },
  {
    "id": "market-16",
    "topic": "market",
    "zh": "一共",
    "zhTrad": "一共",
    "py": "yígòng",
    "pos": "Phó từ",
    "vi": "tổng cộng",
    "ex": {
      "zh": "一共多少钱？",
      "zhTrad": "一共多少錢？",
      "py": "yí gòng duō shao qián?",
      "vi": "Tổng cộng bao nhiêu tiền?"
    }
  },
  {
    "id": "market-17",
    "topic": "market",
    "zh": "怎么卖",
    "zhTrad": "怎麼賣",
    "py": "zěnme mài",
    "pos": "Cụm từ",
    "vi": "bán thế nào (hỏi giá)",
    "ex": {
      "zh": "这个怎么卖？",
      "zhTrad": "這個怎麼賣？",
      "py": "zhè ge zěn me mài?",
      "vi": "Cái này bán thế nào?"
    }
  },
  {
    "id": "shopping-01",
    "topic": "shopping",
    "zh": "买",
    "zhTrad": "買",
    "py": "mǎi",
    "pos": "Động từ",
    "vi": "mua",
    "ex": {
      "zh": "我想买一件衣服。",
      "zhTrad": "我想買一件衣服。",
      "py": "wǒ xiǎng mǎi yí jiàn yī fu.",
      "vi": "Tôi muốn mua một bộ quần áo."
    }
  },
  {
    "id": "shopping-02",
    "topic": "shopping",
    "zh": "卖",
    "zhTrad": "賣",
    "py": "mài",
    "pos": "Động từ",
    "vi": "bán",
    "ex": {
      "zh": "这儿卖茶叶吗？",
      "zhTrad": "這兒賣茶葉嗎？",
      "py": "zhèr mài chá yè ma?",
      "vi": "Ở đây có bán chè (lá trà) không?"
    }
  },
  {
    "id": "shopping-03",
    "topic": "shopping",
    "zh": "衣服",
    "zhTrad": "衣服",
    "py": "yīfu",
    "pos": "Danh từ",
    "vi": "quần áo",
    "ex": {
      "zh": "这件衣服多少钱？",
      "zhTrad": "這件衣服多少錢？",
      "py": "zhè jiàn yī fu duō shao qián?",
      "vi": "Bộ quần áo này bao nhiêu tiền?"
    }
  },
  {
    "id": "shopping-04",
    "topic": "shopping",
    "zh": "件",
    "zhTrad": "件",
    "py": "jiàn",
    "pos": "Lượng từ",
    "vi": "chiếc (lượng từ cho áo, việc)",
    "ex": {
      "zh": "我要这件。",
      "zhTrad": "我要這件。",
      "py": "wǒ yào zhè jiàn.",
      "vi": "Tôi lấy chiếc này."
    }
  },
  {
    "id": "shopping-05",
    "topic": "shopping",
    "zh": "鞋",
    "zhTrad": "鞋",
    "py": "xié",
    "pos": "Danh từ",
    "vi": "giày",
    "ex": {
      "zh": "这双鞋有点儿小。",
      "zhTrad": "這雙鞋有點兒小。",
      "py": "zhè shuāng xié yǒu diǎnr xiǎo.",
      "vi": "Đôi giày này hơi nhỏ."
    }
  },
  {
    "id": "shopping-06",
    "topic": "shopping",
    "zh": "大",
    "zhTrad": "大",
    "py": "dà",
    "pos": "Tính từ",
    "vi": "to, lớn",
    "ex": {
      "zh": "这件太大了。",
      "zhTrad": "這件太大了。",
      "py": "zhè jiàn tài dà le.",
      "vi": "Chiếc này to quá."
    }
  },
  {
    "id": "shopping-07",
    "topic": "shopping",
    "zh": "小",
    "zhTrad": "小",
    "py": "xiǎo",
    "pos": "Tính từ",
    "vi": "nhỏ, bé",
    "ex": {
      "zh": "有没有小一点儿的？",
      "zhTrad": "有沒有小一點兒的？",
      "py": "yǒu méi yǒu xiǎo yì diǎnr de?",
      "vi": "Có chiếc nào nhỏ hơn một chút không?"
    }
  },
  {
    "id": "shopping-08",
    "topic": "shopping",
    "zh": "试",
    "zhTrad": "試",
    "py": "shì",
    "pos": "Động từ",
    "vi": "thử",
    "ex": {
      "zh": "我可以试一下吗？",
      "zhTrad": "我可以試一下嗎？",
      "py": "wǒ kě yǐ shì yí xià ma?",
      "vi": "Tôi thử một chút được không?"
    }
  },
  {
    "id": "shopping-09",
    "topic": "shopping",
    "zh": "可以",
    "zhTrad": "可以",
    "py": "kěyǐ",
    "pos": "Động từ",
    "vi": "có thể, được phép",
    "ex": {
      "zh": "可以刷卡吗？",
      "zhTrad": "可以刷卡嗎？",
      "py": "kě yǐ shuā kǎ ma?",
      "vi": "Có thể quẹt thẻ không?"
    }
  },
  {
    "id": "shopping-10",
    "topic": "shopping",
    "zh": "商店",
    "zhTrad": "商店",
    "py": "shāngdiàn",
    "pos": "Danh từ",
    "vi": "cửa hàng",
    "ex": {
      "zh": "这个商店的东西很便宜。",
      "zhTrad": "這個商店的東西很便宜。",
      "py": "zhè ge shāng diàn de dōng xi hěn pián yi.",
      "vi": "Đồ ở cửa hàng này rất rẻ."
    }
  },
  {
    "id": "shopping-11",
    "topic": "shopping",
    "zh": "东西",
    "zhTrad": "東西",
    "py": "dōngxi",
    "pos": "Danh từ",
    "vi": "đồ, đồ vật",
    "ex": {
      "zh": "我去超市买东西。",
      "zhTrad": "我去超市買東西。",
      "py": "wǒ qù chāo shì mǎi dōng xi.",
      "vi": "Tôi đi siêu thị mua đồ."
    }
  },
  {
    "id": "shopping-12",
    "topic": "shopping",
    "zh": "超市",
    "zhTrad": "超市",
    "py": "chāoshì",
    "pos": "Danh từ",
    "vi": "siêu thị",
    "ex": {
      "zh": "超市几点关门？",
      "zhTrad": "超市幾點關門？",
      "py": "chāo shì jǐ diǎn guān mén?",
      "vi": "Siêu thị mấy giờ đóng cửa?"
    }
  },
  {
    "id": "shopping-13",
    "topic": "shopping",
    "zh": "付钱",
    "zhTrad": "付錢",
    "py": "fù qián",
    "pos": "Động từ",
    "vi": "trả tiền",
    "ex": {
      "zh": "在哪儿付钱？",
      "zhTrad": "在哪兒付錢？",
      "py": "zài nǎr fù qián?",
      "vi": "Trả tiền ở đâu?"
    }
  },
  {
    "id": "shopping-14",
    "topic": "shopping",
    "zh": "打折",
    "zhTrad": "打折",
    "py": "dǎ zhé",
    "pos": "Động từ",
    "vi": "giảm giá",
    "ex": {
      "zh": "今天打折吗？",
      "zhTrad": "今天打折嗎？",
      "py": "jīn tiān dǎ zhé ma?",
      "vi": "Hôm nay có giảm giá không?"
    }
  },
  {
    "id": "shopping-15",
    "topic": "shopping",
    "zh": "手机",
    "zhTrad": "手機",
    "py": "shǒujī",
    "pos": "Danh từ",
    "vi": "điện thoại di động",
    "ex": {
      "zh": "我可以用手机付钱吗？",
      "zhTrad": "我可以用手機付錢嗎？",
      "py": "wǒ kě yǐ yòng shǒu jī fù qián ma?",
      "vi": "Tôi trả tiền bằng điện thoại được không?"
    }
  },
  {
    "id": "home-01",
    "topic": "home",
    "zh": "房子",
    "zhTrad": "房子",
    "py": "fángzi",
    "pos": "Danh từ",
    "vi": "ngôi nhà",
    "ex": {
      "zh": "他们的房子很大。",
      "zhTrad": "他們的房子很大。",
      "py": "tā men de fáng zi hěn dà.",
      "vi": "Nhà của họ rất to."
    }
  },
  {
    "id": "home-02",
    "topic": "home",
    "zh": "房间",
    "zhTrad": "房間",
    "py": "fángjiān",
    "pos": "Danh từ",
    "vi": "căn phòng",
    "ex": {
      "zh": "我的房间很干净。",
      "zhTrad": "我的房間很乾淨。",
      "py": "wǒ de fáng jiān hěn gān jìng.",
      "vi": "Phòng của tôi rất sạch."
    }
  },
  {
    "id": "home-03",
    "topic": "home",
    "zh": "厨房",
    "zhTrad": "廚房",
    "py": "chúfáng",
    "pos": "Danh từ",
    "vi": "nhà bếp",
    "ex": {
      "zh": "妈妈在厨房做饭。",
      "zhTrad": "媽媽在廚房做飯。",
      "py": "mā ma zài chú fáng zuò fàn.",
      "vi": "Mẹ đang nấu cơm trong bếp."
    }
  },
  {
    "id": "home-04",
    "topic": "home",
    "zh": "客厅",
    "zhTrad": "客廳",
    "py": "kètīng",
    "pos": "Danh từ",
    "vi": "phòng khách",
    "ex": {
      "zh": "我们在客厅喝茶。",
      "zhTrad": "我們在客廳喝茶。",
      "py": "wǒ men zài kè tīng hē chá.",
      "vi": "Chúng tôi uống trà ở phòng khách."
    }
  },
  {
    "id": "home-05",
    "topic": "home",
    "zh": "门",
    "zhTrad": "門",
    "py": "mén",
    "pos": "Danh từ",
    "vi": "cửa",
    "ex": {
      "zh": "请关门。",
      "zhTrad": "請關門。",
      "py": "qǐng guān mén.",
      "vi": "Xin đóng cửa lại."
    }
  },
  {
    "id": "home-06",
    "topic": "home",
    "zh": "窗户",
    "zhTrad": "窗戶",
    "py": "chuānghu",
    "pos": "Danh từ",
    "vi": "cửa sổ",
    "ex": {
      "zh": "请打开窗户。",
      "zhTrad": "請打開窗戶。",
      "py": "qǐng dǎ kāi chuāng hu.",
      "vi": "Xin mở cửa sổ ra."
    }
  },
  {
    "id": "home-07",
    "topic": "home",
    "zh": "桌子",
    "zhTrad": "桌子",
    "py": "zhuōzi",
    "pos": "Danh từ",
    "vi": "cái bàn",
    "ex": {
      "zh": "书在桌子上。",
      "zhTrad": "書在桌子上。",
      "py": "shū zài zhuō zi shàng.",
      "vi": "Quyển sách ở trên bàn."
    }
  },
  {
    "id": "home-08",
    "topic": "home",
    "zh": "椅子",
    "zhTrad": "椅子",
    "py": "yǐzi",
    "pos": "Danh từ",
    "vi": "cái ghế",
    "ex": {
      "zh": "请坐这把椅子。",
      "zhTrad": "請坐這把椅子。",
      "py": "qǐng zuò zhè bǎ yǐ zi.",
      "vi": "Mời ngồi chiếc ghế này."
    }
  },
  {
    "id": "home-09",
    "topic": "home",
    "zh": "床",
    "zhTrad": "床",
    "py": "chuáng",
    "pos": "Danh từ",
    "vi": "cái giường",
    "ex": {
      "zh": "这张床很舒服。",
      "zhTrad": "這張床很舒服。",
      "py": "zhè zhāng chuáng hěn shū fu.",
      "vi": "Chiếc giường này rất êm."
    }
  },
  {
    "id": "home-10",
    "topic": "home",
    "zh": "电视",
    "zhTrad": "電視",
    "py": "diànshì",
    "pos": "Danh từ",
    "vi": "tivi",
    "ex": {
      "zh": "晚上我和丈夫一起看电视。",
      "zhTrad": "晚上我和丈夫一起看電視。",
      "py": "wǎn shang wǒ hé zhàng fu yì qǐ kàn diàn shì.",
      "vi": "Buổi tối tôi và chồng cùng xem tivi."
    }
  },
  {
    "id": "home-11",
    "topic": "home",
    "zh": "睡觉",
    "zhTrad": "睡覺",
    "py": "shuì jiào",
    "pos": "Động từ",
    "vi": "ngủ",
    "ex": {
      "zh": "我每天十点睡觉。",
      "zhTrad": "我每天十點睡覺。",
      "py": "wǒ měi tiān shí diǎn shuì jiào.",
      "vi": "Ngày nào tôi cũng ngủ lúc mười giờ."
    }
  },
  {
    "id": "home-12",
    "topic": "home",
    "zh": "打扫",
    "zhTrad": "打掃",
    "py": "dǎsǎo",
    "pos": "Động từ",
    "vi": "dọn dẹp, quét dọn",
    "ex": {
      "zh": "周末我打扫房间。",
      "zhTrad": "週末我打掃房間。",
      "py": "zhōu mò wǒ dǎ sǎo fáng jiān.",
      "vi": "Cuối tuần tôi dọn phòng."
    }
  },
  {
    "id": "home-13",
    "topic": "home",
    "zh": "干净",
    "zhTrad": "乾淨",
    "py": "gānjìng",
    "pos": "Tính từ",
    "vi": "sạch sẽ",
    "ex": {
      "zh": "你家真干净！",
      "zhTrad": "你家真乾淨！",
      "py": "nǐ jiā zhēn gān jìng!",
      "vi": "Nhà bạn sạch quá!"
    }
  },
  {
    "id": "home-14",
    "topic": "home",
    "zh": "在",
    "zhTrad": "在",
    "py": "zài",
    "pos": "Giới từ",
    "vi": "ở; đang",
    "ex": {
      "zh": "我在家。",
      "zhTrad": "我在家。",
      "py": "wǒ zài jiā.",
      "vi": "Tôi ở nhà."
    }
  },
  {
    "id": "home-15",
    "topic": "home",
    "zh": "做饭",
    "zhTrad": "做飯",
    "py": "zuò fàn",
    "pos": "Động từ",
    "vi": "nấu cơm",
    "ex": {
      "zh": "我每天给家人做饭。",
      "zhTrad": "我每天給家人做飯。",
      "py": "wǒ měi tiān gěi jiā rén zuò fàn.",
      "vi": "Ngày nào tôi cũng nấu cơm cho cả nhà."
    }
  },
  {
    "id": "jobs-01",
    "topic": "jobs",
    "zh": "工作",
    "zhTrad": "工作",
    "py": "gōngzuò",
    "pos": "Danh từ",
    "vi": "công việc; làm việc",
    "ex": {
      "zh": "你做什么工作？",
      "zhTrad": "你做什麼工作？",
      "py": "nǐ zuò shén me gōng zuò?",
      "vi": "Bạn làm nghề gì?"
    }
  },
  {
    "id": "jobs-02",
    "topic": "jobs",
    "zh": "老师",
    "zhTrad": "老師",
    "py": "lǎoshī",
    "pos": "Danh từ",
    "vi": "giáo viên",
    "ex": {
      "zh": "我的汉语老师很好。",
      "zhTrad": "我的漢語老師很好。",
      "py": "wǒ de Hàn yǔ lǎo shī hěn hǎo.",
      "vi": "Cô giáo tiếng Trung của tôi rất tốt."
    }
  },
  {
    "id": "jobs-03",
    "topic": "jobs",
    "zh": "医生",
    "zhTrad": "醫生",
    "py": "yīshēng",
    "pos": "Danh từ",
    "vi": "bác sĩ",
    "ex": {
      "zh": "我女儿是医生。",
      "zhTrad": "我女兒是醫生。",
      "py": "wǒ nǚ ér shì yī shēng.",
      "vi": "Con gái tôi là bác sĩ."
    }
  },
  {
    "id": "jobs-04",
    "topic": "jobs",
    "zh": "护士",
    "zhTrad": "護士",
    "py": "hùshi",
    "pos": "Danh từ",
    "vi": "y tá",
    "ex": {
      "zh": "她当了二十年护士。",
      "zhTrad": "她當了二十年護士。",
      "py": "tā dāng le èr shí nián hù shi.",
      "vi": "Cô ấy làm y tá hai mươi năm rồi."
    }
  },
  {
    "id": "jobs-05",
    "topic": "jobs",
    "zh": "司机",
    "zhTrad": "司機",
    "py": "sījī",
    "pos": "Danh từ",
    "vi": "tài xế",
    "ex": {
      "zh": "我丈夫是出租车司机。",
      "zhTrad": "我丈夫是出租車司機。",
      "py": "wǒ zhàng fu shì chū zū chē sī jī.",
      "vi": "Chồng tôi là tài xế taxi."
    }
  },
  {
    "id": "jobs-06",
    "topic": "jobs",
    "zh": "公司",
    "zhTrad": "公司",
    "py": "gōngsī",
    "pos": "Danh từ",
    "vi": "công ty",
    "ex": {
      "zh": "他在一家公司上班。",
      "zhTrad": "他在一家公司上班。",
      "py": "tā zài yì jiā gōng sī shàng bān.",
      "vi": "Anh ấy làm việc ở một công ty."
    }
  },
  {
    "id": "jobs-07",
    "topic": "jobs",
    "zh": "上班",
    "zhTrad": "上班",
    "py": "shàng bān",
    "pos": "Động từ",
    "vi": "đi làm",
    "ex": {
      "zh": "你几点上班？",
      "zhTrad": "你幾點上班？",
      "py": "nǐ jǐ diǎn shàng bān?",
      "vi": "Mấy giờ bạn đi làm?"
    }
  },
  {
    "id": "jobs-08",
    "topic": "jobs",
    "zh": "下班",
    "zhTrad": "下班",
    "py": "xià bān",
    "pos": "Động từ",
    "vi": "tan làm",
    "ex": {
      "zh": "我五点下班。",
      "zhTrad": "我五點下班。",
      "py": "wǒ wǔ diǎn xià bān.",
      "vi": "Tôi tan làm lúc năm giờ."
    }
  },
  {
    "id": "jobs-09",
    "topic": "jobs",
    "zh": "退休",
    "zhTrad": "退休",
    "py": "tuìxiū",
    "pos": "Động từ",
    "vi": "nghỉ hưu",
    "ex": {
      "zh": "我已经退休了。",
      "zhTrad": "我已經退休了。",
      "py": "wǒ yǐ jīng tuì xiū le.",
      "vi": "Tôi đã nghỉ hưu rồi."
    }
  },
  {
    "id": "jobs-10",
    "topic": "jobs",
    "zh": "做生意",
    "zhTrad": "做生意",
    "py": "zuò shēngyi",
    "pos": "Động từ",
    "vi": "buôn bán, kinh doanh",
    "ex": {
      "zh": "我在市场做生意。",
      "zhTrad": "我在市場做生意。",
      "py": "wǒ zài shì chǎng zuò shēng yi.",
      "vi": "Tôi buôn bán ở chợ."
    }
  },
  {
    "id": "jobs-11",
    "topic": "jobs",
    "zh": "学生",
    "zhTrad": "學生",
    "py": "xuésheng",
    "pos": "Danh từ",
    "vi": "học sinh, sinh viên",
    "ex": {
      "zh": "我孙子是小学生。",
      "zhTrad": "我孫子是小學生。",
      "py": "wǒ sūn zi shì xiǎo xué sheng.",
      "vi": "Cháu tôi là học sinh tiểu học."
    }
  },
  {
    "id": "jobs-12",
    "topic": "jobs",
    "zh": "忙",
    "zhTrad": "忙",
    "py": "máng",
    "pos": "Tính từ",
    "vi": "bận",
    "ex": {
      "zh": "你最近忙吗？",
      "zhTrad": "你最近忙嗎？",
      "py": "nǐ zuì jìn máng ma?",
      "vi": "Dạo này bạn có bận không?"
    }
  },
  {
    "id": "jobs-13",
    "topic": "jobs",
    "zh": "累",
    "zhTrad": "累",
    "py": "lèi",
    "pos": "Tính từ",
    "vi": "mệt",
    "ex": {
      "zh": "今天工作很累。",
      "zhTrad": "今天工作很累。",
      "py": "jīn tiān gōng zuò hěn lèi.",
      "vi": "Hôm nay làm việc rất mệt."
    }
  },
  {
    "id": "jobs-14",
    "topic": "jobs",
    "zh": "工人",
    "zhTrad": "工人",
    "py": "gōngrén",
    "pos": "Danh từ",
    "vi": "công nhân",
    "ex": {
      "zh": "他是工厂的工人。",
      "zhTrad": "他是工廠的工人。",
      "py": "tā shì gōng chǎng de gōng rén.",
      "vi": "Anh ấy là công nhân nhà máy."
    }
  },
  {
    "id": "health-01",
    "topic": "health",
    "zh": "舒服",
    "zhTrad": "舒服",
    "py": "shūfu",
    "pos": "Tính từ",
    "vi": "dễ chịu, khỏe khoắn",
    "ex": {
      "zh": "我今天不太舒服。",
      "zhTrad": "我今天不太舒服。",
      "py": "wǒ jīn tiān bú tài shū fu.",
      "vi": "Hôm nay tôi thấy không được khỏe lắm."
    }
  },
  {
    "id": "health-02",
    "topic": "health",
    "zh": "生病",
    "zhTrad": "生病",
    "py": "shēng bìng",
    "pos": "Động từ",
    "vi": "bị ốm",
    "ex": {
      "zh": "他生病了，没来上班。",
      "zhTrad": "他生病了，沒來上班。",
      "py": "tā shēng bìng le, méi lái shàng bān.",
      "vi": "Anh ấy bị ốm nên không đi làm."
    }
  },
  {
    "id": "health-03",
    "topic": "health",
    "zh": "头疼",
    "zhTrad": "頭疼",
    "py": "tóuténg",
    "pos": "Tính từ",
    "vi": "đau đầu",
    "ex": {
      "zh": "我有点儿头疼。",
      "zhTrad": "我有點兒頭疼。",
      "py": "wǒ yǒu diǎnr tóu téng.",
      "vi": "Tôi hơi đau đầu."
    }
  },
  {
    "id": "health-04",
    "topic": "health",
    "zh": "感冒",
    "zhTrad": "感冒",
    "py": "gǎnmào",
    "pos": "Động từ",
    "vi": "bị cảm",
    "ex": {
      "zh": "我感冒了。",
      "zhTrad": "我感冒了。",
      "py": "wǒ gǎn mào le.",
      "vi": "Tôi bị cảm rồi."
    }
  },
  {
    "id": "health-05",
    "topic": "health",
    "zh": "发烧",
    "zhTrad": "發燒",
    "py": "fā shāo",
    "pos": "Động từ",
    "vi": "sốt",
    "ex": {
      "zh": "你发烧吗？",
      "zhTrad": "你發燒嗎？",
      "py": "nǐ fā shāo ma?",
      "vi": "Bạn có bị sốt không?"
    }
  },
  {
    "id": "health-06",
    "topic": "health",
    "zh": "医院",
    "zhTrad": "醫院",
    "py": "yīyuàn",
    "pos": "Danh từ",
    "vi": "bệnh viện",
    "ex": {
      "zh": "我要去医院看病。",
      "zhTrad": "我要去醫院看病。",
      "py": "wǒ yào qù yī yuàn kàn bìng.",
      "vi": "Tôi phải đi bệnh viện khám bệnh."
    }
  },
  {
    "id": "health-07",
    "topic": "health",
    "zh": "药",
    "zhTrad": "藥",
    "py": "yào",
    "pos": "Danh từ",
    "vi": "thuốc",
    "ex": {
      "zh": "这个药一天吃三次。",
      "zhTrad": "這個藥一天吃三次。",
      "py": "zhè ge yào yì tiān chī sān cì.",
      "vi": "Thuốc này mỗi ngày uống ba lần."
    }
  },
  {
    "id": "health-08",
    "topic": "health",
    "zh": "休息",
    "zhTrad": "休息",
    "py": "xiūxi",
    "pos": "Động từ",
    "vi": "nghỉ ngơi",
    "ex": {
      "zh": "你好好休息吧。",
      "zhTrad": "你好好休息吧。",
      "py": "nǐ hǎo hǎo xiū xi ba.",
      "vi": "Bạn nghỉ ngơi cho khỏe nhé."
    }
  },
  {
    "id": "health-09",
    "topic": "health",
    "zh": "身体",
    "zhTrad": "身體",
    "py": "shēntǐ",
    "pos": "Danh từ",
    "vi": "cơ thể; sức khỏe",
    "ex": {
      "zh": "你身体好吗？",
      "zhTrad": "你身體好嗎？",
      "py": "nǐ shēn tǐ hǎo ma?",
      "vi": "Bạn có khỏe không?"
    }
  },
  {
    "id": "health-10",
    "topic": "health",
    "zh": "运动",
    "zhTrad": "運動",
    "py": "yùndòng",
    "pos": "Động từ",
    "vi": "vận động, tập thể dục",
    "ex": {
      "zh": "我每天早上运动半个小时。",
      "zhTrad": "我每天早上運動半個小時。",
      "py": "wǒ měi tiān zǎo shang yùn dòng bàn gè xiǎo shí.",
      "vi": "Sáng nào tôi cũng tập thể dục nửa tiếng."
    }
  },
  {
    "id": "health-11",
    "topic": "health",
    "zh": "散步",
    "zhTrad": "散步",
    "py": "sàn bù",
    "pos": "Động từ",
    "vi": "đi dạo",
    "ex": {
      "zh": "吃完饭我们去散步吧。",
      "zhTrad": "吃完飯我們去散步吧。",
      "py": "chī wán fàn wǒ men qù sàn bù ba.",
      "vi": "Ăn xong chúng ta đi dạo nhé."
    }
  },
  {
    "id": "health-12",
    "topic": "health",
    "zh": "疼",
    "zhTrad": "疼",
    "py": "téng",
    "pos": "Tính từ",
    "vi": "đau",
    "ex": {
      "zh": "我的腿很疼。",
      "zhTrad": "我的腿很疼。",
      "py": "wǒ de tuǐ hěn téng.",
      "vi": "Chân tôi rất đau."
    }
  },
  {
    "id": "health-13",
    "topic": "health",
    "zh": "健康",
    "zhTrad": "健康",
    "py": "jiànkāng",
    "pos": "Tính từ",
    "vi": "khỏe mạnh",
    "ex": {
      "zh": "祝你身体健康！",
      "zhTrad": "祝你身體健康！",
      "py": "zhù nǐ shēn tǐ jiàn kāng!",
      "vi": "Chúc bạn sức khỏe dồi dào!"
    }
  },
  {
    "id": "health-14",
    "topic": "health",
    "zh": "看病",
    "zhTrad": "看病",
    "py": "kàn bìng",
    "pos": "Động từ",
    "vi": "khám bệnh, đi khám",
    "ex": {
      "zh": "明天我去医院看病。",
      "zhTrad": "明天我去醫院看病。",
      "py": "míng tiān wǒ qù yī yuàn kàn bìng.",
      "vi": "Ngày mai tôi đi bệnh viện khám bệnh."
    }
  },
  {
    "id": "travel-01",
    "topic": "travel",
    "zh": "旅游",
    "zhTrad": "旅遊",
    "py": "lǚyóu",
    "pos": "Động từ",
    "vi": "du lịch",
    "ex": {
      "zh": "我想去北京旅游。",
      "zhTrad": "我想去北京旅遊。",
      "py": "wǒ xiǎng qù Běi jīng lǚ yóu.",
      "vi": "Tôi muốn đi du lịch Bắc Kinh."
    }
  },
  {
    "id": "travel-02",
    "topic": "travel",
    "zh": "飞机",
    "zhTrad": "飛機",
    "py": "fēijī",
    "pos": "Danh từ",
    "vi": "máy bay",
    "ex": {
      "zh": "我们坐飞机去上海。",
      "zhTrad": "我們坐飛機去上海。",
      "py": "wǒ men zuò fēi jī qù Shàng hǎi.",
      "vi": "Chúng tôi đi máy bay đến Thượng Hải."
    }
  },
  {
    "id": "travel-03",
    "topic": "travel",
    "zh": "火车站",
    "zhTrad": "火車站",
    "py": "huǒchēzhàn",
    "pos": "Danh từ",
    "vi": "ga tàu hỏa",
    "ex": {
      "zh": "火车站在哪儿？",
      "zhTrad": "火車站在哪兒？",
      "py": "huǒ chē zhàn zài nǎr?",
      "vi": "Ga tàu hỏa ở đâu?"
    }
  },
  {
    "id": "travel-04",
    "topic": "travel",
    "zh": "票",
    "zhTrad": "票",
    "py": "piào",
    "pos": "Danh từ",
    "vi": "vé",
    "ex": {
      "zh": "我买两张票。",
      "zhTrad": "我買兩張票。",
      "py": "wǒ mǎi liǎng zhāng piào.",
      "vi": "Tôi mua hai vé."
    }
  },
  {
    "id": "travel-05",
    "topic": "travel",
    "zh": "酒店",
    "zhTrad": "酒店",
    "py": "jiǔdiàn",
    "pos": "Danh từ",
    "vi": "khách sạn",
    "ex": {
      "zh": "我住在这个酒店。",
      "zhTrad": "我住在這個酒店。",
      "py": "wǒ zhù zài zhè ge jiǔ diàn.",
      "vi": "Tôi ở khách sạn này."
    }
  },
  {
    "id": "travel-06",
    "topic": "travel",
    "zh": "护照",
    "zhTrad": "護照",
    "py": "hùzhào",
    "pos": "Danh từ",
    "vi": "hộ chiếu",
    "ex": {
      "zh": "请给我看一下您的护照。",
      "zhTrad": "請給我看一下您的護照。",
      "py": "qǐng gěi wǒ kàn yí xià nín de hù zhào.",
      "vi": "Xin cho tôi xem hộ chiếu của ông/bà."
    }
  },
  {
    "id": "travel-07",
    "topic": "travel",
    "zh": "哪儿",
    "zhTrad": "哪兒",
    "py": "nǎr",
    "pos": "Đại từ",
    "vi": "ở đâu",
    "ex": {
      "zh": "洗手间在哪儿？",
      "zhTrad": "洗手間在哪兒？",
      "py": "xǐ shǒu jiān zài nǎr?",
      "vi": "Nhà vệ sinh ở đâu?"
    }
  },
  {
    "id": "travel-08",
    "topic": "travel",
    "zh": "左边",
    "zhTrad": "左邊",
    "py": "zuǒbian",
    "pos": "Danh từ",
    "vi": "bên trái",
    "ex": {
      "zh": "银行在左边。",
      "zhTrad": "銀行在左邊。",
      "py": "yín háng zài zuǒ bian.",
      "vi": "Ngân hàng ở bên trái."
    }
  },
  {
    "id": "travel-09",
    "topic": "travel",
    "zh": "右边",
    "zhTrad": "右邊",
    "py": "yòubian",
    "pos": "Danh từ",
    "vi": "bên phải",
    "ex": {
      "zh": "医院在右边。",
      "zhTrad": "醫院在右邊。",
      "py": "yī yuàn zài yòu bian.",
      "vi": "Bệnh viện ở bên phải."
    }
  },
  {
    "id": "travel-10",
    "topic": "travel",
    "zh": "一直走",
    "zhTrad": "一直走",
    "py": "yìzhí zǒu",
    "pos": "Cụm từ",
    "vi": "đi thẳng",
    "ex": {
      "zh": "一直走，然后往左拐。",
      "zhTrad": "一直走，然後往左拐。",
      "py": "yì zhí zǒu, rán hòu wǎng zuǒ guǎi.",
      "vi": "Đi thẳng, sau đó rẽ trái."
    }
  },
  {
    "id": "travel-11",
    "topic": "travel",
    "zh": "远",
    "zhTrad": "遠",
    "py": "yuǎn",
    "pos": "Tính từ",
    "vi": "xa",
    "ex": {
      "zh": "这儿离火车站远吗？",
      "zhTrad": "這兒離火車站遠嗎？",
      "py": "zhèr lí huǒ chē zhàn yuǎn ma?",
      "vi": "Từ đây đến ga tàu có xa không?"
    }
  },
  {
    "id": "travel-12",
    "topic": "travel",
    "zh": "近",
    "zhTrad": "近",
    "py": "jìn",
    "pos": "Tính từ",
    "vi": "gần",
    "ex": {
      "zh": "很近，走路五分钟。",
      "zhTrad": "很近，走路五分鐘。",
      "py": "hěn jìn, zǒu lù wǔ fēn zhōng.",
      "vi": "Rất gần, đi bộ năm phút."
    }
  },
  {
    "id": "travel-13",
    "topic": "travel",
    "zh": "出租车",
    "zhTrad": "出租車",
    "py": "chūzūchē",
    "pos": "Danh từ",
    "vi": "xe taxi",
    "ex": {
      "zh": "我们坐出租车去吧。",
      "zhTrad": "我們坐出租車去吧。",
      "py": "wǒ men zuò chū zū chē qù ba.",
      "vi": "Chúng ta đi taxi nhé."
    }
  },
  {
    "id": "travel-14",
    "topic": "travel",
    "zh": "拍照",
    "zhTrad": "拍照",
    "py": "pāi zhào",
    "pos": "Động từ",
    "vi": "chụp ảnh",
    "ex": {
      "zh": "这里可以拍照吗？",
      "zhTrad": "這裡可以拍照嗎？",
      "py": "zhè lǐ kě yǐ pāi zhào ma?",
      "vi": "Ở đây có được chụp ảnh không?"
    }
  },
  {
    "id": "travel-15",
    "topic": "travel",
    "zh": "地铁",
    "zhTrad": "地鐵",
    "py": "dìtiě",
    "pos": "Danh từ",
    "vi": "tàu điện ngầm",
    "ex": {
      "zh": "坐地铁很方便。",
      "zhTrad": "坐地鐵很方便。",
      "py": "zuò dì tiě hěn fāng biàn.",
      "vi": "Đi tàu điện ngầm rất tiện."
    }
  },
  {
    "id": "travel-16",
    "topic": "travel",
    "zh": "银行",
    "zhTrad": "銀行",
    "py": "yínháng",
    "pos": "Danh từ",
    "vi": "ngân hàng",
    "ex": {
      "zh": "附近有银行吗？",
      "zhTrad": "附近有銀行嗎？",
      "py": "fù jìn yǒu yín háng ma?",
      "vi": "Gần đây có ngân hàng không?"
    }
  }
];
