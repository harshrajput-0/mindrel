// Turns a model's error ("429 RESOURCE_EXHAUSTED ...") into a clear message that says what to do.
// Used when a build stops: the chat shows this text.

export function explainModelError(message: string, modelLabel: string): string {
  const text = message.toLowerCase();

  // Over the free limit, or too many requests
  if (/429|resource_exhausted|quota|rate limit|too many requests|exhausted/.test(text)) {
    return (
      `${modelLabel} is busy or over its free limit. Wait a minute, or choose another coding model ` +
      `in the model menu and press Continue.\n\n(${shorten(message)})`
    );
  }

  // The model is overloaded or down for a moment
  if (/503|overload|unavailable|high demand|temporarily/.test(text)) {
    return (
      `${modelLabel} is overloaded right now. Try again in a minute, or choose another coding model ` +
      `in the model menu and press Continue.\n\n(${shorten(message)})`
    );
  }

  // The model name does not exist (or is not allowed for this key)
  if (/404|not found|not supported|does not exist/.test(text)) {
    return (
      `${modelLabel} could not be found by the provider. Choose another coding model in the model menu.` +
      `\n\n(${shorten(message)})`
    );
  }

  // The key was refused
  if (/401|403|api key|api_key|permission|unauthorized|forbidden/.test(text)) {
    return (
      `The provider refused the API key for ${modelLabel}. Check the key in your .env file, ` +
      `or choose another coding model.\n\n(${shorten(message)})`
    );
  }

  return message;
}

function shorten(message: string): string {
  const oneLine = message.replace(/\s+/g, " ").trim();
  return oneLine.length > 200 ? `${oneLine.slice(0, 200)}…` : oneLine;
}
