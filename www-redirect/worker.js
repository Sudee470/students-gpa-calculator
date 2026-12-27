// Sends www.studentsgpacalculator.ca to the same page on studentsgpacalculator.ca
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:"; url.hostname = "studentsgpacalculator.ca"; url.port = "";
    return Response.redirect(url.href, 301);
  }
};
