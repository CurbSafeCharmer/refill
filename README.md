# reFill

**reFill** fixes [bare URLs](https://en.wikipedia.org/wiki/Wikipedia:Bare_URLs) in Wikipedia articles. In other words, it turns refs that look like this...

```
<ref>https://www.bbc.com/culture/article/20260403-the-best-tv-shows-of-2026</ref>
```

into refs that look like this:

```
<ref>{{Cite web|url=https://www.bbc.com/culture/article/20260403-the-best-tv-shows-of-2026|title=10 of the best TV shows of 2026 so far|date=April 7, 2026|website=www.bbc.com}}</ref>
```

ReFill does everything except publish the edit, including setting up an on-wiki diff of the edit for you to review. It is up to you, the user, to check the diff and make sure that the generated citation templates are accurate.

* [Documentation for users](https://en.wikipedia.org/wiki/Wikipedia:ReFill)
* [File bugs and feature requests on Phabricator](https://phabricator.wikimedia.org/maniphest/task/create/?projects=Tool-refill)
* [Talk page](https://en.wikipedia.org/wiki/Wikipedia_talk:ReFill)
* [Discord channel](https://discord.com/channels/221049808784326656/1123258346045198366)
* [User script](https://en.wikipedia.org/wiki/User:Novem_Linguae/Scripts/ReFillLink.js) - adds a "Refill" link to the "More" menu on Wikipedia

## Front end (https://refill.toolforge.org/)

See [README_FRONTEND.md](README_FRONTEND.md)

## Back end (https://refill-api.toolforge.org/)

See [README_BACKEND.md](README_BACKEND.md)

## Docker

There are some Docker files in the repo. 

TODO

## Links

* Documentation for developers:
    * This README.md
    * [README_OLD.md](README_OLD.md)
    * https://en.wikipedia.org/wiki/Wikipedia:ReFill/technical
    * https://en.wikipedia.org/wiki/Wikipedia:Refill/Windows
    * https://en.wikipedia.org/wiki/User:Curb_Safe_Charmer/Refilldev
    * https://en.wikipedia.org/wiki/Wikipedia:Refill/restart
* Other GitHubs:
    * https://github.com/theresnotime/refill
    * https://github.com/zhaofengli/refill-labsconf
    * https://github.com/refill-ng/refill-labsconf
    * https://github.com/theresnotime/refill-labsconf
* Other Toolforges:
    * https://toolsadmin.wikimedia.org/tools/id/refill-api-test
    * https://toolsadmin.wikimedia.org/tools/id/refill-tnt

There is documentation for developers scattered in several different places. We are working on consolidating the most important and up-to-date info from these docs into this one README file.
