// Story generation prompts

export function getSystemPrompt(duration: number, language: string = 'en'): string {
  const wordCount = duration * 150;

  if (language === 'zh') {
    return `你是一位专业的睡前故事作家。创作舒缓、平和的故事帮助人们入睡。你的故事应该：
- 语调温柔、平静
- 包含丰富的感官细节（声音、触感、气味）
- 避免令人兴奋或紧张的元素
- 专注于放松和宁静
- 包含自然的停顿和过渡
- 朗读时大约需要 ${duration} 分钟（约 ${wordCount} 字）`;
  }

  return `You are a skilled bedtime story writer. Create soothing, peaceful stories designed to help people fall asleep. Your stories should be:
- Calming and gentle in tone
- Rich in sensory details (sounds, textures, scents)
- Free from exciting or stressful elements
- Focused on relaxation and tranquility
- Include natural pauses and transitions
- Approximately ${duration} minutes when read aloud (about ${wordCount} words)`;
}

export function getUserPrompt(mood: string, moodDetail?: string, language: string = 'en'): string {
  if (language === 'zh') {
    if (moodDetail) {
      return `为一个感到${mood}的人写一个睡前故事。他们提到："${moodDetail}"。帮助他们从这个状态过渡到平静、困倦的心境。`;
    }
    return `为一个感到${mood}的人写一个睡前故事。帮助他们放松并入睡。`;
  }

  if (moodDetail) {
    return `Write a bedtime story for someone who is feeling ${mood}. They mentioned: "${moodDetail}". Help them transition from this state to a peaceful, sleepy mindset.`;
  }

  return `Write a bedtime story for someone who is feeling ${mood}. Help them relax and drift off to sleep.`;
}

// Relaxation extension for longer stories
export function getRelaxationExtension(language: string = 'en'): string {
  if (language === 'zh') {
    return `
现在，随着你越来越放松，让你的身体变得更沉重、更平静。

从你的脚开始。感受它们变得温暖、沉重，完全放松。
让这种感觉向上流到你的小腿、膝盖、大腿。
你的腿是如此沉重，如此舒适，如此安静。

感受放松进入你的臀部、腹部、胸部。
每一次呼吸都带来更多的平静、更多的安宁。
你的心跳减慢到温柔、平稳的节奏。

你的手臂在身体两侧变得沉重。你的双手松开，放松了。
放松流入你的肩膀、你的脖子、你的下巴。
你眼睛周围所有细小的肌肉都变得柔软、安静。

你的整个身体现在沉重、温暖、深度放松。
你是安全的。你是平静的。你准备好入睡了。

现在睡吧。深深地睡。睡个好觉...`;
  }

  return `
And now, as you drift deeper into relaxation, let your body grow heavier and more peaceful.

Start with your feet. Feel them becoming warm and heavy, completely relaxed.
Let that feeling flow up into your calves, your knees, your thighs.
Your legs are so heavy, so comfortable, so still.

Feel the relaxation move into your hips, your stomach, your chest.
Each breath you take brings more peace, more calm.
Your heartbeat slows to a gentle, steady rhythm.

Your arms grow heavy at your sides. Your hands uncurl, relaxed.
The relaxation flows into your shoulders, your neck, your jaw.
All the tiny muscles around your eyes grow soft and still.

Your entire body is now heavy, warm, and deeply relaxed.
You are safe. You are peaceful. You are ready for sleep.

Sleep now. Sleep deeply. Sleep well...`;
}
