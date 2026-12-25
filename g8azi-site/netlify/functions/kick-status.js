exports.handler = async function () {
  const channel = "g8azi";
  const url = `https://kick.com/api/v2/channels/${channel}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json"
      }
    });

    if (!res.ok) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ live: false, error: "upstream_status_" + res.status })
      };
    }

    const data = await res.json();
    const livestreams = data && data.livestream ? data.livestream : null;
    const isLive = Boolean(livestreams);

    const game =
      (livestreams && livestreams.categories && livestreams.categories[0] && livestreams.categories[0].name) ||
      (data && data.recent_categories && data.recent_categories[0] && data.recent_categories[0].name) ||
      "";

    const viewers = livestreams && typeof livestreams.viewer_count === "number"
      ? livestreams.viewer_count
      : 0;

    const title = (livestreams && livestreams.session_title) || "";
    const thumbnail =
      (livestreams && livestreams.thumbnail && (livestreams.thumbnail.url || livestreams.thumbnail.src)) ||
      "";

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({
        live: isLive,
        viewers,
        game,
        title,
        thumbnail
      })
    };
  } catch (err) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ live: false, error: "fetch_failed" })
    };
  }
};