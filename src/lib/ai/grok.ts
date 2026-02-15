import axios from "axios";
import type { AIProvider, GenerateStoryParams } from "./types";
import { getSystemPrompt, getUserPrompt, getRelaxationExtension } from "./prompts";

const GROK_API_URL = process.env.GROK_API_URL || "https://api.x.ai/v1";
const GROK_API_KEY = process.env.GROK_API_KEY;

interface GrokResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export class GrokProvider implements AIProvider {
  name = 'grok' as const;

  isAvailable(): boolean {
    return !!GROK_API_KEY;
  }

  async generateStory(params: GenerateStoryParams): Promise<string> {
    const { mood, moodDetail, duration, language = 'en' } = params;

    if (!GROK_API_KEY) {
      return this.generateMockStory(mood, moodDetail, duration, language);
    }

    const systemPrompt = getSystemPrompt(duration, language);
    const userPrompt = getUserPrompt(mood, moodDetail, language);

    try {
      const response = await axios.post<GrokResponse>(
        `${GROK_API_URL}/chat/completions`,
        {
          model: "grok-beta",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: duration * 200,
        },
        {
          headers: {
            Authorization: `Bearer ${GROK_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data.choices[0]?.message?.content || this.generateMockStory(mood, moodDetail, duration, language);
    } catch (error) {
      console.error("Grok API error:", error);
      return this.generateMockStory(mood, moodDetail, duration, language);
    }
  }

  private generateMockStory(mood: string, moodDetail?: string, duration: number = 10, language: string = 'en'): string {
    const moodStories: Record<string, Record<string, string>> = {
      en: {
        relaxed: `In a quiet meadow where the grass sways gently in the evening breeze, there lived a small cottage made of honey-colored stone. The cottage had a thatched roof where birds would nest, and windows that caught the last golden light of sunset.

Inside, everything was warm and peaceful. A fire crackled softly in the hearth, casting dancing shadows on the walls. The old armchair by the window held layers of soft blankets, worn smooth by years of use.

As night falls over the meadow, the crickets begin their gentle song. Fireflies blink in and out among the tall grass, like stars that have drifted down to earth. The air smells of lavender and wild thyme.

You settle into the armchair, feeling the warmth of the fire and the comfort of this peaceful place. Your breathing slows naturally, matching the rhythm of the swaying grass outside.

The stars emerge one by one in the darkening sky. The moon rises slowly, casting silver light across the meadow. Everything is quiet, everything is calm.

Sleep comes easily here, like a gentle wave washing over the shore. Your eyelids grow heavy, your body relaxes deeply. The meadow holds you safe as you drift into peaceful dreams...`,

        anxious: `High above the clouds, where the air is always clear and still, there floats a small island of white silk. This is the Cloud Haven, a place where worried thoughts gently dissolve like morning mist.

To reach the Cloud Haven, you simply close your eyes and imagine floating upward, lighter than a feather. The cares of the day grow smaller below you, until they are just tiny specks in the distance.

Here on the silk-soft clouds, everything is quiet and safe. No deadlines, no expectations, no noise. Just endless white peace stretching in every direction.

The cloud beneath you is perfectly supportive, cradling your body like a hammock made of air. You feel weightless, free from all tension.

As you rest here, gentle breezes carry away your worries one by one. Each breath you take draws in peace, each breath you release lets go of another concern.

The sky around you slowly deepens to a soft indigo. Stars appear, but they don't demand anything from you. They simply shine, peaceful and constant.

Your body grows heavier with relaxation, sinking comfortably into the cloud. Sleep approaches like a kind friend, ready to take you somewhere even more peaceful...`,

        sad: `In the heart of an ancient forest, where the trees have stood for hundreds of years, there is a hidden garden where tears become dewdrops on flower petals.

This garden has seen many seasons, many storms, many quiet dawns. The old trees here understand sorrow, and they offer their strength freely to anyone who visits.

You walk along a mossy path, the ground soft beneath your feet. The air is cool and smells of rain-washed earth. Somewhere nearby, a stream flows over smooth stones, its gentle sound a comfort.

In the center of the garden stands an enormous oak tree, its branches spreading wide like protective arms. You settle at its base, leaning against bark that has weathered centuries of seasons.

Here, you don't have to be anything for anyone. The tree doesn't ask you to smile or pretend. It simply holds space for you, steady and patient.

As evening comes, fireflies drift through the garden like gentle lanterns. The sky turns soft shades of rose and violet. Your breathing slows, matching the rhythm of the forest.

Rest now. The garden will watch over you. Tomorrow will come in its own time. For now, there is only this peaceful place, and the healing darkness of night...`,

        happy: `On a gentle hill overlooking a peaceful valley, there stands a little house with windows that glow golden in the twilight. This is the House of Happy Memories, where joyful moments are kept safe forever.

As you approach along the winding path, you notice flowers growing alongside - each one a different color, each one swaying gently in the warm breeze. Butterflies dance between them, their wings catching the last light of day.

Inside the house, you find rooms filled with comfortable chairs and soft blankets. The walls are lined with shelves holding tiny glowing jars - each one containing a happy memory, preserved like fireflies in glass.

You choose a cozy chair by the window. From here, you can see the valley below, peaceful in the gathering dusk. Birds are singing their evening songs, a gentle chorus of contentment.

A warm cup of herbal tea appears beside you, steam rising in curling patterns. The scent is calming - chamomile and honey and lavender.

As night settles over the valley, you feel a profound sense of contentment. Today was good, and tomorrow holds its own promise. But for now, there is only this perfect moment of peace.

Your eyes grow heavy with pleasant tiredness. The House of Happy Memories wraps you in warmth as you drift toward sleep, carrying joy into your dreams...`,

        stressed: `Far below the surface of the ocean, where the water is always calm and blue, there exists a sanctuary of perfect quiet. This is the Deep Peace, a place where the weight of the world simply floats away.

To reach this place, imagine yourself sinking slowly beneath the surface. The noise of the world above grows distant, muffled by layers of gentle water. You are safe here, supported by the ocean itself.

The water is the perfect temperature - neither warm nor cool, just perfectly neutral. It holds you effortlessly, freeing you from gravity's constant pull. Your muscles begin to unwind, one by one.

All around you, soft light filters down from above, creating dancing patterns on the sandy floor. Fish drift past lazily, their movements slow and graceful.

There is nothing to do here, nowhere to be. Time moves differently in the Deep Peace. There is only the gentle current, the soft light, the profound quiet.

Your thoughts slow like everything else down here. Worries that seemed so urgent become distant, floating away like bubbles toward the surface.

As peace fills you completely, you feel yourself growing drowsy. The ocean rocks you gently, like a cradle. Sleep is coming, and it will be deep and restorative...`,

        neutral: `In the space between day and night, there exists a quiet room where time moves slowly. The walls are painted the color of twilight, and the floor is covered in soft rugs that feel like moss beneath your feet.

This room has no clocks, no phones, no demands. It exists outside of schedules and responsibilities. Here, you can simply be.

A comfortable bed sits in the center of the room, piled high with blankets and pillows. The sheets are cool and smooth, the kind that feel wonderful against tired skin.

Through the window, you can see the sky changing colors - from orange to pink to purple to deep blue. Stars are beginning to appear, one by one, like candles being lit in a dark church.

You lie down on the bed, feeling your body sink into its softness. The mattress supports you perfectly, as if it were made just for you.

Your breathing naturally deepens and slows. In and out, in and out. Each exhale releases a little more tension. Each inhale brings a little more peace.

The room darkens as night arrives. The stars outside multiply. Your eyelids grow heavy, then heavier still.

There is nothing to do but sleep. And sleep comes easily, naturally, like water finding its level. You drift into peaceful darkness, held safe in this quiet room between worlds...`,
      },
      zh: {
        relaxed: `在一片宁静的草地上，晚风轻拂，草地随风摇曳。这里有一座蜂蜜色石头砌成的小屋。茅草屋顶上鸟儿筑巢，窗户捕捉着夕阳最后的光芒。

屋内温暖而宁静。壁炉里的火噼啪作响，在墙上投下舞动的影子。窗边的旧扶手椅上铺着柔软的毯子，经过多年的使用已经变得光滑舒适。

夜幕降临草地，蟋蟀开始轻声歌唱。萤火虫在高高的草丛中闪烁，就像飘落人间的星星。空气中弥漫着薰衣草和野薄荷的香气。

你安坐在扶手椅上，感受着炉火的温暖和这个宁静之地的舒适。你的呼吸自然地放慢，与外面草地的摇曳节奏相呼应。

星星一颗颗出现在渐暗的天空中。月亮缓缓升起，银色的光芒洒满草地。一切都安静，一切都平静。

睡意轻易地来临，就像温柔的波浪冲刷着海岸。你的眼皮变得沉重，身体深深地放松。草地安全地拥抱着你，带你进入平静的梦境...`,

        anxious: `在云层之上，空气总是清澈宁静的地方，漂浮着一座白丝绸般的小岛。这是云之港，一个让烦恼像晨雾一样轻轻消散的地方。

要到达云之港，只需闭上眼睛，想象自己像羽毛一样轻盈地向上飘浮。白天的烦恼在你下方变得越来越小，直到变成远处的小点。

在这柔软如丝的云朵上，一切都很安静、安全。没有截止日期，没有期望，没有噪音。只有无尽的白色宁静向四面八方延伸。

你身下的云朵完美地支撑着你，像空气做的吊床一样包裹着你的身体。你感觉失重般轻松，从所有紧张中解脱出来。

当你在这里休息时，微风轻轻地一个接一个带走你的烦恼。每一次呼吸吸入平静，每一次呼气释放又一个担忧。

你周围的天空慢慢变成柔和的靛蓝色。星星出现，但它们不要求你做任何事。它们只是闪耀着，平静而恒定。

你的身体因放松而变得更加沉重，舒适地陷入云朵。睡眠像一位友善的朋友走来，准备带你到一个更平静的地方...`,

        sad: `在古老森林的深处，树木已经伫立了数百年，有一个隐秘的花园，眼泪会变成花瓣上的露珠。

这个花园见证了许多季节、许多风暴、许多宁静的黎明。这里的老树理解悲伤，它们无偿地将力量给予每一位来访者。

你沿着长满苔藓的小径行走，脚下的地面柔软。空气凉爽，散发着雨后泥土的气息。不远处，溪水流过光滑的石头，轻柔的声音令人安慰。

花园中央矗立着一棵巨大的橡树，它的枝干像保护的双臂一样向四周伸展。你在树根处安顿下来，靠在经历了数百年风雨的树皮上。

在这里，你不需要为任何人变成任何样子。树不要求你微笑或伪装。它只是为你留出空间，稳定而耐心。

傍晚来临，萤火虫像温柔的灯笼一样在花园中飘浮。天空变成柔和的玫瑰色和紫罗兰色。你的呼吸放慢，与森林的节奏相匹配。

现在休息吧。花园会守护你。明天会在它自己的时间到来。此刻，只有这个宁静的地方，和夜晚治愈的黑暗...`,

        happy: `在一座俯瞰宁静山谷的温和山丘上，矗立着一座小房子，窗户在黄昏中发出金色的光芒。这是快乐记忆之家，快乐的时刻被永远安全地保存在这里。

当你沿着蜿蜒的小径走近，你会注意到花朵在旁边生长——每一朵都是不同的颜色，每一朵都在温暖的微风中轻轻摇曳。蝴蝶在花间飞舞，翅膀捕捉着一天最后的光芒。

在房子里，你会发现充满舒适椅子和柔软毯子的房间。墙上排列着架子，上面放着微小发光的罐子——每一个都装着一段快乐的记忆，像玻璃中的萤火虫一样保存着。

你选择窗边一把舒适的椅子。从这里，你可以看到下面的山谷，在渐深的暮色中宁静祥和。鸟儿唱着夜曲，一曲温柔的满足之歌。

一杯温暖的草本茶出现在你身边，蒸汽螺旋上升。香气令人平静——洋甘菊、蜂蜜和薰衣草。

当夜幕降临山谷，你感到深深的满足。今天是美好的，明天也有自己的希望。但此刻，只有这完美的宁静时刻。

你的眼睛因愉快的疲倦而变得沉重。快乐记忆之家用温暖包裹着你，带你进入梦乡，将喜悦带入你的梦境...`,

        stressed: `在海洋深处，水总是平静蔚蓝的地方，存在着一个完美宁静的庇护所。这是深层宁静，一个让世界重量简单飘走的地方。

要到达这里，想象自己慢慢沉入水面之下。上方世界的噪音变得遥远，被层层温柔的水所阻隔。你在这里很安全，被海洋本身所支撑。

水的温度完美——不温不凉，恰到好处。它毫不费力地托着你，让你从重力的持续拉扯中解脱。你的肌肉开始一个接一个地放松。

在你周围，柔和的光线从上方过滤下来，在沙质海底创造出舞动的图案。鱼儿懒洋洋地游过，动作缓慢而优雅。

这里无事可做，无处可去。在深层宁静中，时间流逝得不同。只有温柔的水流、柔和的光线、深沉的宁静。

你的思绪像这里的一切一样慢下来。曾经显得如此紧迫的烦恼变得遥远，像气泡一样飘向水面。

当平静完全充满你，你感到自己变得困倦。海洋轻轻地摇着你，像摇篮一样。睡眠即将来临，它将是深沉而恢复性的...`,

        neutral: `在白天和黑夜之间的空间里，存在一个时间缓慢流逝的安静房间。墙壁被漆成黄昏的颜色，地板铺着像苔藓一样柔软的地毯。

这个房间没有时钟，没有电话，没有要求。它存在于时间表和责任之外。在这里，你可以简单地存在。

房间中央有一张舒适的床，堆满了毯子和枕头。床单凉爽光滑，疲惫的肌肤触感美妙。

透过窗户，你可以看到天空变色——从橙色到粉色到紫色到深蓝。星星开始一颗颗出现，就像在黑暗教堂中点燃的蜡烛。

你躺在床上，感受身体陷入它的柔软。床垫完美地支撑着你，仿佛专为你而制。

你的呼吸自然地加深和放慢。吸气和呼气，吸气和呼气。每一次呼气释放更多的紧张。每一次吸气带来更多的平静。

夜晚来临时房间变暗。外面的星星增多。你的眼皮变重，然后更重。

除了睡觉无事可做。睡眠轻易地、自然地来临，就像水找到自己的水平。你飘入平静的黑暗，被这个介于世界之间的安静房间安全地托着...`,
      },
    };

    let story = moodStories[language]?.[mood] || moodStories.en[mood] || moodStories.en.neutral;

    // Add mood detail context if provided
    if (moodDetail) {
      if (language === 'zh') {
        story = `今晚，当你准备入睡时，你的脑海中想着：${moodDetail}。让这些思绪随着我们的开始慢慢消散...\n\n${story}`;
      } else {
        story = `Tonight, as you settle in for sleep, your mind turns to: ${moodDetail}. Let these thoughts gently fade as we begin...\n\n${story}`;
      }
    }

    // For longer durations, extend the story with relaxation techniques
    if (duration > 15) {
      story += `\n\n${getRelaxationExtension(language)}`;
    }

    return story;
  }
}

// Export singleton instance
export const grokProvider = new GrokProvider();
