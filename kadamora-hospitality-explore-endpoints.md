# Kadamora API — Hospitality Explore Endpoints

> Extracted from the supplied Kadamora API OpenAPI documentation. This file contains only the **Hospitality Explore** endpoints and the schemas/responses they reference.

## Base URL and authentication

- **Base path:** `/api/v1`
- **Authentication:** Bearer JWT (`Authorization: Bearer <accessToken>`).
- **Access:** These Explore endpoints require a logged-in user.

## Endpoints

### `GET /hospitality/explore` — Explore every listing type on one page

Published listings of every type (Festival, Destination, Park, Hotel, Arts & Culture) as cards, filtered
and ranked. Any logged-in user can browse. Drafts, deleted listings, listings whose business or owner account
has been deleted, events that have ended and destinations whose dates are over are never included.

Filters combine (AND); a blank value counts as not sent. Unknown query parameters are rejected.

**sort=recommended** (default) ranks by, in order of weight: the rating (a weighted average that pulls
listings with few reviews towards the platform average, so one 5-star review doesn't outrank hundreds of
good ones, and new listings without reviews start in the middle rather than at the bottom), search
relevance when searching, how soon an event starts (always-open listings are never ranked below upcoming
events for being undated), how recently the listing was published (new businesses get a boost that fades
over about a month), the number of reviews, distance when latitude/longitude are sent, and how complete
the listing is. A business's second and later listings are ranked a little lower each, so one business
can't fill a page. The order is stable for the hour, so paging through doesn't repeat or skip listings.

One card format for every type: the shared fields, then `details` with the type's own fields
(`listingType` says which). Open a listing with GET /hospitality/explore/listings/{id}.

This replaces the per-type browse endpoints: for one type's page send `categories` with its slug (and
`subCategories` for its sub-category chips); for the events page add `sort=soonest`.

```json
{
  "get": {
    "summary": "Explore every listing type on one page",
    "description": "Published listings of every type (Festival, Destination, Park, Hotel, Arts & Culture) as cards, filtered\nand ranked. Any logged-in user can browse. Drafts, deleted listings, listings whose business or owner account\nhas been deleted, events that have ended and destinations whose dates are over are never included.\n\nFilters combine (AND); a blank value counts as not sent. Unknown query parameters are rejected.\n\n**sort=recommended** (default) ranks by, in order of weight: the rating (a weighted average that pulls\nlistings with few reviews towards the platform average, so one 5-star review doesn't outrank hundreds of\ngood ones, and new listings without reviews start in the middle rather than at the bottom), search\nrelevance when searching, how soon an event starts (always-open listings are never ranked below upcoming\nevents for being undated), how recently the listing was published (new businesses get a boost that fades\nover about a month), the number of reviews, distance when latitude/longitude are sent, and how complete\nthe listing is. A business's second and later listings are ranked a little lower each, so one business\ncan't fill a page. The order is stable for the hour, so paging through doesn't repeat or skip listings.\n\nOne card format for every type: the shared fields, then `details` with the type's own fields\n(`listingType` says which). Open a listing with GET /hospitality/explore/listings/{id}.\n\nThis replaces the per-type browse endpoints: for one type's page send `categories` with its slug (and\n`subCategories` for its sub-category chips); for the events page add `sort=soonest`.\n",
    "tags": [
      "Hospitality Explore"
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "parameters": [
      {
        "in": "query",
        "name": "page",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "default": 1
        }
      },
      {
        "in": "query",
        "name": "limit",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 50,
          "default": 12
        }
      },
      {
        "in": "query",
        "name": "categories",
        "description": "Category slugs from GET /hospitality/explore/categories, comma-separated (`festival,hotel`) or repeated\n(`categories=festival&categories=hotel`). Listings in any of them. Blank means all categories.\n",
        "schema": {
          "type": "string",
          "example": "festival,hotel"
        }
      },
      {
        "in": "query",
        "name": "subCategories",
        "description": "Sub-category slugs of the one category in `categories` (its `subCategories` in GET /hospitality/explore/categories),\ncomma-separated or repeated, e.g. `categories=arts-culture&subCategories=museum,art_gallery`. Needs exactly\none category. Blank means all.\n",
        "schema": {
          "type": "string",
          "example": "museum,art_gallery"
        }
      },
      {
        "in": "query",
        "name": "sort",
        "description": "`recommended` (default, see above), `soonest` (events and dated destinations by when they start,\nongoing ones first, then always-open listings by recommendation), `newest` (most recently published), `rating` (weighted rating,\nthen number of reviews), `price_asc` / `price_desc` (by startingPrice; listings without a price last),\n`distance` (nearest first; needs latitude and longitude).\n",
        "schema": {
          "type": "string",
          "enum": [
            "recommended",
            "soonest",
            "newest",
            "rating",
            "price_asc",
            "price_desc",
            "distance"
          ],
          "default": "recommended"
        }
      },
      {
        "in": "query",
        "name": "search",
        "description": "Words matched (case-insensitive) against the listing's name, city, state, category (e.g. \"hotel\",\n\"festival\"), sub-category (e.g. \"nature reserve\"), tags and description. Every word must match somewhere,\nso \"lagos hotel\" finds hotels in Lagos. Name matches rank highest. Spaces are collapsed; blank means no search.\n",
        "schema": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        }
      },
      {
        "in": "query",
        "name": "stateId",
        "description": "Only listings in this state (from the locations endpoints). Blank means all of Nigeria.",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      {
        "in": "query",
        "name": "city",
        "description": "Only listings in this city (whole name, case-insensitive).",
        "schema": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        }
      },
      {
        "in": "query",
        "name": "minPrice",
        "description": "Naira. Compared with each listing's `startingPrice`: the cheapest ticket (Parks, Events, Arts & Culture;\n0 when there are no tickets, i.e. free entry), the cheapest room per night (Hotels) or the admission\nprice (Destinations). Listings without a price (a hotel with no rooms, a destination with no price) are\nleft out when minPrice or maxPrice is sent. `maxPrice=0` gives free listings only.\n",
        "schema": {
          "type": "number",
          "minimum": 0
        }
      },
      {
        "in": "query",
        "name": "maxPrice",
        "description": "Naira; at least minPrice. See minPrice.",
        "schema": {
          "type": "number",
          "minimum": 0
        }
      },
      {
        "in": "query",
        "name": "startDate",
        "description": "YYYY-MM-DD, Nigeria time. With endDate: listings open or happening on at least one day in the range.\nEvents count if their run overlaps the range; destinations if their dates overlap it or they have none;\nhotels, parks and arts & culture are always open so always count. Only startDate: from that day on.\nOnly endDate: from today to that day.\n",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      {
        "in": "query",
        "name": "endDate",
        "description": "YYYY-MM-DD, Nigeria time; not before startDate.",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      {
        "in": "query",
        "name": "minRating",
        "description": "Only listings whose average rating is at least this. Listings with no reviews are left out.",
        "schema": {
          "type": "number",
          "minimum": 1,
          "maximum": 5
        }
      },
      {
        "in": "query",
        "name": "latitude",
        "description": "The user's position, sent with longitude. Nearer listings rank higher, cards get `distanceKm`, and radiusKm and sort=distance become available.",
        "schema": {
          "type": "number",
          "minimum": -90,
          "maximum": 90
        }
      },
      {
        "in": "query",
        "name": "longitude",
        "schema": {
          "type": "number",
          "minimum": -180,
          "maximum": 180
        }
      },
      {
        "in": "query",
        "name": "radiusKm",
        "description": "Only listings within this distance of latitude/longitude (which are then required).",
        "schema": {
          "type": "number",
          "minimum": 1,
          "maximum": 1500
        }
      }
    ],
    "responses": {
      "200": {
        "description": "One page of cards. No matches is not an error: `data` is `[]` and `pagination.total` is 0.\n",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": true
                },
                "statusCode": {
                  "type": "number",
                  "example": 200
                },
                "message": {
                  "type": "string",
                  "example": "Listings retrieved successfully"
                },
                "data": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/ExploreListingCard"
                  }
                },
                "errors": {
                  "type": "object",
                  "nullable": true,
                  "example": null
                },
                "pagination": {
                  "type": "object",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "example": 1
                    },
                    "limit": {
                      "type": "integer",
                      "example": 12
                    },
                    "total": {
                      "type": "integer",
                      "example": 30
                    },
                    "totalPages": {
                      "type": "integer",
                      "example": 3
                    }
                  }
                }
              }
            }
          }
        }
      },
      "400": {
        "description": "A query parameter is invalid. `errors` lists the messages per parameter.",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ValidationErrorResponse"
            },
            "examples": {
              "invalidCategory": {
                "summary": "Unknown category slug",
                "value": {
                  "success": false,
                  "statusCode": 400,
                  "message": "Query validation failed",
                  "data": null,
                  "errors": {
                    "categories": [
                      "categories must be one or more of: festival, destination, park, hotel, arts-culture"
                    ]
                  }
                }
              },
              "invalidSubCategory": {
                "summary": "Sub-category without a single category, or of another category",
                "value": {
                  "success": false,
                  "statusCode": 400,
                  "message": "Query validation failed",
                  "data": null,
                  "errors": {
                    "subCategories": [
                      "subCategories for hotel must be one or more of: luxury_hotel, beach_resort, budget_hotel, safari_lodge"
                    ]
                  }
                }
              },
              "invalidRanges": {
                "summary": "Price and date ranges the wrong way round",
                "value": {
                  "success": false,
                  "statusCode": 400,
                  "message": "Query validation failed",
                  "data": null,
                  "errors": {
                    "maxPrice": [
                      "maxPrice cannot be less than minPrice"
                    ],
                    "endDate": [
                      "endDate cannot be before startDate"
                    ]
                  }
                }
              },
              "incompleteLocation": {
                "summary": "Distance options without a full position",
                "value": {
                  "success": false,
                  "statusCode": 400,
                  "message": "Query validation failed",
                  "data": null,
                  "errors": {
                    "latitude": [
                      "Send longitude with latitude"
                    ],
                    "radiusKm": [
                      "radiusKm needs latitude and longitude"
                    ],
                    "sort": [
                      "sort=distance needs latitude and longitude"
                    ]
                  }
                }
              },
              "unknownParameter": {
                "summary": "A parameter this endpoint doesn't take",
                "value": {
                  "success": false,
                  "statusCode": 400,
                  "message": "Query validation failed",
                  "data": null,
                  "errors": {
                    "category": [
                      "property category should not exist"
                    ]
                  }
                }
              }
            }
          }
        }
      },
      "401": {
        "$ref": "#/components/responses/SessionUnauthorized"
      },
      "403": {
        "$ref": "#/components/responses/AccountNotActive"
      },
      "429": {
        "$ref": "#/components/responses/TooManyRequests"
      }
    }
  }
}
```

### `GET /hospitality/explore/categories` — Explore categories with listing counts

The five categories (Festival, Destination, Park, Hotel, Arts & Culture) in display order, for the
Categories chips. `listingCount` is how many listings GET /hospitality/explore would return for that
category with the same filters: send the filters the user has set (all optional, same rules as there)
to keep the counts in step. Every category is always returned, with 0 when nothing matches.

Every listing is filed under its type's category automatically when it is created.

`subCategories` are the category's sub-categories in display order, e.g. Corporate Events, Music &
Entertainment, Cultural & Traditional for Festival. Use them for the sub-category chips: show `name`, send
`slug` in `subCategories`. (Every listing form sends the `slug` as `category`, except that the event form
sends the `id` as `eventType`.)
Admins manage these, so read them from here instead of hard-coding them.

```json
{
  "get": {
    "summary": "Explore categories with listing counts",
    "description": "The five categories (Festival, Destination, Park, Hotel, Arts & Culture) in display order, for the\nCategories chips. `listingCount` is how many listings GET /hospitality/explore would return for that\ncategory with the same filters: send the filters the user has set (all optional, same rules as there)\nto keep the counts in step. Every category is always returned, with 0 when nothing matches.\n\nEvery listing is filed under its type's category automatically when it is created.\n\n`subCategories` are the category's sub-categories in display order, e.g. Corporate Events, Music &\nEntertainment, Cultural & Traditional for Festival. Use them for the sub-category chips: show `name`, send\n`slug` in `subCategories`. (Every listing form sends the `slug` as `category`, except that the event form\nsends the `id` as `eventType`.)\nAdmins manage these, so read them from here instead of hard-coding them.\n",
    "tags": [
      "Hospitality Explore"
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "parameters": [
      {
        "in": "query",
        "name": "search",
        "description": "Words matched (case-insensitive) against the listing's name, city, state, category (e.g. \"hotel\",\n\"festival\"), sub-category (e.g. \"nature reserve\"), tags and description. Every word must match somewhere,\nso \"lagos hotel\" finds hotels in Lagos. Name matches rank highest. Spaces are collapsed; blank means no search.\n",
        "schema": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        }
      },
      {
        "in": "query",
        "name": "stateId",
        "description": "Only listings in this state (from the locations endpoints). Blank means all of Nigeria.",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      {
        "in": "query",
        "name": "city",
        "description": "Only listings in this city (whole name, case-insensitive).",
        "schema": {
          "type": "string",
          "minLength": 2,
          "maxLength": 100
        }
      },
      {
        "in": "query",
        "name": "minPrice",
        "description": "Naira. Compared with each listing's `startingPrice`: the cheapest ticket (Parks, Events, Arts & Culture;\n0 when there are no tickets, i.e. free entry), the cheapest room per night (Hotels) or the admission\nprice (Destinations). Listings without a price (a hotel with no rooms, a destination with no price) are\nleft out when minPrice or maxPrice is sent. `maxPrice=0` gives free listings only.\n",
        "schema": {
          "type": "number",
          "minimum": 0
        }
      },
      {
        "in": "query",
        "name": "maxPrice",
        "description": "Naira; at least minPrice. See minPrice.",
        "schema": {
          "type": "number",
          "minimum": 0
        }
      },
      {
        "in": "query",
        "name": "startDate",
        "description": "YYYY-MM-DD, Nigeria time. With endDate: listings open or happening on at least one day in the range.\nEvents count if their run overlaps the range; destinations if their dates overlap it or they have none;\nhotels, parks and arts & culture are always open so always count. Only startDate: from that day on.\nOnly endDate: from today to that day.\n",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      {
        "in": "query",
        "name": "endDate",
        "description": "YYYY-MM-DD, Nigeria time; not before startDate.",
        "schema": {
          "type": "string",
          "format": "date"
        }
      },
      {
        "in": "query",
        "name": "minRating",
        "description": "Only listings whose average rating is at least this. Listings with no reviews are left out.",
        "schema": {
          "type": "number",
          "minimum": 1,
          "maximum": 5
        }
      },
      {
        "in": "query",
        "name": "latitude",
        "description": "The user's position, sent with longitude. Nearer listings rank higher, cards get `distanceKm`, and radiusKm and sort=distance become available.",
        "schema": {
          "type": "number",
          "minimum": -90,
          "maximum": 90
        }
      },
      {
        "in": "query",
        "name": "longitude",
        "schema": {
          "type": "number",
          "minimum": -180,
          "maximum": 180
        }
      },
      {
        "in": "query",
        "name": "radiusKm",
        "description": "Only listings within this distance of latitude/longitude (which are then required).",
        "schema": {
          "type": "number",
          "minimum": 1,
          "maximum": 1500
        }
      }
    ],
    "responses": {
      "200": {
        "description": "The categories",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": true
                },
                "statusCode": {
                  "type": "number",
                  "example": 200
                },
                "message": {
                  "type": "string",
                  "example": "Categories retrieved successfully"
                },
                "data": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/HospitalityCategoryWithCount"
                  }
                },
                "errors": {
                  "type": "object",
                  "nullable": true,
                  "example": null
                }
              }
            }
          }
        }
      },
      "400": {
        "description": "A query parameter is invalid. `errors` lists the messages per parameter.",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ValidationErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 400,
              "message": "Query validation failed",
              "data": null,
              "errors": {
                "stateId": [
                  "stateId must be a state id"
                ]
              }
            }
          }
        }
      },
      "401": {
        "$ref": "#/components/responses/SessionUnauthorized"
      },
      "403": {
        "$ref": "#/components/responses/AccountNotActive"
      },
      "429": {
        "$ref": "#/components/responses/TooManyRequests"
      }
    }
  }
}
```

### `GET /hospitality/explore/listings/{id}` — View a listing of any type

Everything the listing page shows, for any listing type: the detail of its type (`listingType` says which:
city_destination, park_nature, event_festival, hotel_resort or arts_culture), plus `host`, the business
running it, and `isFavorite`. Any logged-in user can view a published listing. A past event or a destination
whose dates are over can still be opened (for example from favourites or a link).

Reviews: GET /hospitality/explore/listings/{id}/reviews.

Returns 404 for an id that isn't a UUID, doesn't exist, is a draft or deleted, or whose business or owner
account has been deleted.

```json
{
  "get": {
    "summary": "View a listing of any type",
    "description": "Everything the listing page shows, for any listing type: the detail of its type (`listingType` says which:\ncity_destination, park_nature, event_festival, hotel_resort or arts_culture), plus `host`, the business\nrunning it, and `isFavorite`. Any logged-in user can view a published listing. A past event or a destination\nwhose dates are over can still be opened (for example from favourites or a link).\n\nReviews: GET /hospitality/explore/listings/{id}/reviews.\n\nReturns 404 for an id that isn't a UUID, doesn't exist, is a draft or deleted, or whose business or owner\naccount has been deleted.\n",
    "tags": [
      "Hospitality Explore"
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "parameters": [
      {
        "in": "path",
        "name": "id",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      }
    ],
    "responses": {
      "200": {
        "description": "The listing",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": true
                },
                "statusCode": {
                  "type": "number",
                  "example": 200
                },
                "message": {
                  "type": "string",
                  "example": "Listing retrieved successfully"
                },
                "data": {
                  "$ref": "#/components/schemas/AnyListingResponse"
                },
                "errors": {
                  "type": "object",
                  "nullable": true,
                  "example": null
                }
              }
            }
          }
        }
      },
      "401": {
        "$ref": "#/components/responses/SessionUnauthorized"
      },
      "403": {
        "$ref": "#/components/responses/AccountNotActive"
      },
      "404": {
        "description": "No published listing with this id",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 404,
              "message": "Listing not found",
              "data": null,
              "errors": null
            }
          }
        }
      },
      "429": {
        "$ref": "#/components/responses/TooManyRequests"
      }
    }
  }
}
```

### `GET /hospitality/explore/listings/{id}/reviews` — List a listing's reviews (any type)

Reviews of a listing of any type, newest first, with the listing's overall rating in `summary` (average to one
decimal, and count). Any logged-in user can read reviews of a published listing; the owner can always read
their own listing's, whatever its status.

Returns 404 for an id that isn't a UUID, doesn't exist or is deleted, a listing that isn't published (unless
it is the caller's), or one whose business or owner account has been deleted.

```json
{
  "get": {
    "summary": "List a listing's reviews (any type)",
    "description": "Reviews of a listing of any type, newest first, with the listing's overall rating in `summary` (average to one\ndecimal, and count). Any logged-in user can read reviews of a published listing; the owner can always read\ntheir own listing's, whatever its status.\n\nReturns 404 for an id that isn't a UUID, doesn't exist or is deleted, a listing that isn't published (unless\nit is the caller's), or one whose business or owner account has been deleted.\n",
    "tags": [
      "Hospitality Explore"
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "parameters": [
      {
        "in": "path",
        "name": "id",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      {
        "in": "query",
        "name": "page",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "default": 1
        }
      },
      {
        "in": "query",
        "name": "limit",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 50,
          "default": 10
        }
      }
    ],
    "responses": {
      "200": {
        "description": "One page of reviews. No reviews is not an error: `data` is `[]`, `summary` is `{ average: null, count: 0 }`.\n",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": true
                },
                "statusCode": {
                  "type": "number",
                  "example": 200
                },
                "message": {
                  "type": "string",
                  "example": "Reviews retrieved successfully"
                },
                "data": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/ListingReview"
                  }
                },
                "summary": {
                  "$ref": "#/components/schemas/RatingSummary"
                },
                "errors": {
                  "type": "object",
                  "nullable": true,
                  "example": null
                },
                "pagination": {
                  "$ref": "#/components/schemas/Pagination"
                }
              }
            }
          }
        }
      },
      "400": {
        "description": "Invalid page or limit, or an unknown query parameter. `errors` lists the messages per parameter.",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ValidationErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 400,
              "message": "Query validation failed",
              "data": null,
              "errors": {
                "limit": [
                  "limit must be at most 50"
                ]
              }
            }
          }
        }
      },
      "401": {
        "$ref": "#/components/responses/SessionUnauthorized"
      },
      "403": {
        "$ref": "#/components/responses/AccountNotActive"
      },
      "404": {
        "description": "No such listing, or it can't be seen (see above)",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 404,
              "message": "Listing not found",
              "data": null,
              "errors": null
            }
          }
        }
      },
      "429": {
        "$ref": "#/components/responses/TooManyRequests"
      }
    }
  }
}
```

### `POST /hospitality/explore/listings/{id}/reviews` — Rate and review a listing (any type)

Adds the caller's rating (1 to 5, one decimal place) and written review to a published listing of any type.
One review per user per listing (409 for a second one, also when two are sent at once); owners can't review
their own listing (403). The listing owner is notified. Unknown body fields are rejected.

```json
{
  "post": {
    "summary": "Rate and review a listing (any type)",
    "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published listing of any type.\nOne review per user per listing (409 for a second one, also when two are sent at once); owners can't review\ntheir own listing (403). The listing owner is notified. Unknown body fields are rejected.\n",
    "tags": [
      "Hospitality Explore"
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "parameters": [
      {
        "in": "path",
        "name": "id",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      }
    ],
    "requestBody": {
      "required": true,
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/CreateListingReviewDto"
          }
        }
      }
    },
    "responses": {
      "201": {
        "description": "Review added; `summary` is the listing's updated overall rating",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": true
                },
                "statusCode": {
                  "type": "number",
                  "example": 201
                },
                "message": {
                  "type": "string",
                  "example": "Review added successfully"
                },
                "data": {
                  "$ref": "#/components/schemas/ListingReview"
                },
                "summary": {
                  "$ref": "#/components/schemas/RatingSummary"
                },
                "errors": {
                  "type": "object",
                  "nullable": true,
                  "example": null
                }
              }
            }
          }
        }
      },
      "400": {
        "description": "Validation failed (per-field messages in `errors`)",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ValidationErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 400,
              "message": "Validation failed",
              "data": null,
              "errors": {
                "rating": [
                  "Rating must be between 1 and 5"
                ],
                "comment": [
                  "Review must be at least 10 characters"
                ]
              }
            }
          }
        }
      },
      "401": {
        "$ref": "#/components/responses/SessionUnauthorized"
      },
      "403": {
        "description": "The caller owns this listing (or the account is not active)",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 403,
              "message": "You can't review your own listing",
              "data": null,
              "errors": null
            }
          }
        }
      },
      "404": {
        "description": "No such listing, or it is not published, deleted, or its business or owner account has been deleted",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 404,
              "message": "Listing not found",
              "data": null,
              "errors": null
            }
          }
        }
      },
      "409": {
        "description": "The caller has already reviewed this listing",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            },
            "example": {
              "success": false,
              "statusCode": 409,
              "message": "You have already reviewed this listing",
              "data": null,
              "errors": null
            }
          }
        }
      },
      "429": {
        "$ref": "#/components/responses/TooManyRequests"
      }
    }
  }
}
```

## Referenced schemas

### `AnyListingResponse`
```json
{
  "allOf": [
    {
      "oneOf": [
        {
          "$ref": "#/components/schemas/DestinationListingResponse"
        },
        {
          "$ref": "#/components/schemas/ParkListingResponse"
        },
        {
          "$ref": "#/components/schemas/EventListingResponse"
        },
        {
          "$ref": "#/components/schemas/HotelListingResponse"
        },
        {
          "$ref": "#/components/schemas/ArtsCultureListingResponse"
        }
      ],
      "discriminator": {
        "propertyName": "listingType",
        "mapping": {
          "city_destination": "#/components/schemas/DestinationListingResponse",
          "park_nature": "#/components/schemas/ParkListingResponse",
          "event_festival": "#/components/schemas/EventListingResponse",
          "hotel_resort": "#/components/schemas/HotelListingResponse",
          "arts_culture": "#/components/schemas/ArtsCultureListingResponse"
        }
      }
    },
    {
      "$ref": "#/components/schemas/HospitalityListingHost"
    }
  ]
}
```

### `ArtsCultureListingResponse`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "arts_culture"
      ]
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "published"
      ]
    },
    "publishedAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true
    },
    "name": {
      "type": "string",
      "example": "Idanre Hill"
    },
    "category": {
      "type": "string",
      "example": "museum"
    },
    "description": {
      "type": "string",
      "description": "The About text"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "postOnTimeline": {
      "type": "boolean"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ondo"
        }
      }
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Idanre"
    },
    "address": {
      "type": "string",
      "nullable": true
    },
    "latitude": {
      "type": "number",
      "nullable": true,
      "example": 7.1126
    },
    "longitude": {
      "type": "number",
      "nullable": true,
      "example": 5.1153
    },
    "phoneNumber": {
      "type": "string",
      "nullable": true,
      "example": "+2348031234567"
    },
    "email": {
      "type": "string",
      "nullable": true
    },
    "facebookUrl": {
      "type": "string",
      "nullable": true
    },
    "instagramUrl": {
      "type": "string",
      "nullable": true
    },
    "twitterUrl": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "galleryPhotoUrls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "In display order"
    },
    "promotionalVideoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    },
    "videoTourUrl": {
      "type": "string",
      "nullable": true
    },
    "openingTime": {
      "type": "string",
      "nullable": true,
      "example": "10:00"
    },
    "closingTime": {
      "type": "string",
      "nullable": true,
      "example": "18:00"
    },
    "ticketTiers": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/TicketTier"
      },
      "description": "Admission tiers in display order; empty for free entry"
    }
  }
}
```

### `CreateListingReviewDto`
```json
{
  "type": "object",
  "required": [
    "rating",
    "comment"
  ],
  "properties": {
    "rating": {
      "type": "number",
      "minimum": 1,
      "maximum": 5,
      "multipleOf": 0.1,
      "description": "1 to 5, at most one decimal place",
      "example": 4.7
    },
    "comment": {
      "type": "string",
      "minLength": 10,
      "maxLength": 2000,
      "description": "Plain text; must contain letters; HTML is rejected",
      "example": "Beautiful hike with a great view from the top. The guides were friendly."
    }
  }
}
```

### `DestinationListingResponse`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "city_destination"
      ]
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "published"
      ]
    },
    "publishedAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true
    },
    "name": {
      "type": "string",
      "example": "Idanre Hill"
    },
    "category": {
      "type": "string",
      "example": "natural_landmark",
      "description": "Sub-category within the listing type"
    },
    "description": {
      "type": "string",
      "description": "The About text"
    },
    "fromDate": {
      "type": "string",
      "format": "date",
      "nullable": true,
      "example": "2025-11-23"
    },
    "toDate": {
      "type": "string",
      "format": "date",
      "nullable": true,
      "example": "2025-11-30"
    },
    "price": {
      "type": "string",
      "nullable": true,
      "description": "Admission price in naira, decimal string with 2 places",
      "example": "80000.00"
    },
    "expectedNumber": {
      "type": "integer",
      "nullable": true,
      "example": 100
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "postOnTimeline": {
      "type": "boolean"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ondo"
        }
      }
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Idanre"
    },
    "address": {
      "type": "string",
      "nullable": true
    },
    "latitude": {
      "type": "number",
      "nullable": true,
      "example": 7.1126
    },
    "longitude": {
      "type": "number",
      "nullable": true,
      "example": 5.1153
    },
    "phoneNumber": {
      "type": "string",
      "nullable": true,
      "example": "+2348031234567"
    },
    "email": {
      "type": "string",
      "nullable": true
    },
    "facebookUrl": {
      "type": "string",
      "nullable": true
    },
    "instagramUrl": {
      "type": "string",
      "nullable": true
    },
    "twitterUrl": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "galleryPhotoUrls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "In display order"
    },
    "promotionalVideoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

### `ErrorResponse`
```json
{
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "example": false
    },
    "statusCode": {
      "type": "number"
    },
    "message": {
      "type": "string"
    },
    "data": {
      "type": "object",
      "nullable": true
    },
    "errors": {
      "type": "object",
      "nullable": true
    }
  }
}
```

### `EventListingResponse`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "event_festival"
      ]
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "published"
      ]
    },
    "publishedAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true
    },
    "name": {
      "type": "string",
      "example": "Idanre Hill"
    },
    "category": {
      "type": "string",
      "description": "The event type's slug",
      "example": "cultural_traditional"
    },
    "description": {
      "type": "string",
      "description": "The About text"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "postOnTimeline": {
      "type": "boolean"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ondo"
        }
      }
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Idanre"
    },
    "address": {
      "type": "string",
      "nullable": true
    },
    "latitude": {
      "type": "number",
      "nullable": true,
      "example": 7.1126
    },
    "longitude": {
      "type": "number",
      "nullable": true,
      "example": 5.1153
    },
    "phoneNumber": {
      "type": "string",
      "nullable": true,
      "example": "+2348031234567"
    },
    "email": {
      "type": "string",
      "nullable": true
    },
    "facebookUrl": {
      "type": "string",
      "nullable": true
    },
    "instagramUrl": {
      "type": "string",
      "nullable": true
    },
    "twitterUrl": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "galleryPhotoUrls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "In display order"
    },
    "promotionalVideoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    },
    "eventType": {
      "nullable": true,
      "description": "The event's sub-category. Send its `id` as `eventType` when creating or updating.",
      "allOf": [
        {
          "$ref": "#/components/schemas/HospitalitySubCategory"
        }
      ]
    },
    "expectedAttendees": {
      "type": "integer",
      "nullable": true,
      "minimum": 1,
      "maximum": 10000000,
      "example": 5000
    },
    "videoTourUrl": {
      "type": "string",
      "format": "url",
      "nullable": true,
      "maxLength": 255,
      "description": "Link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; stored as https without the #fragment",
      "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    },
    "startDate": {
      "type": "string",
      "format": "date",
      "description": "As entered (Nigeria time)",
      "example": "2026-12-19"
    },
    "startTime": {
      "type": "string",
      "description": "As entered, HH:MM",
      "example": "20:00"
    },
    "endDate": {
      "type": "string",
      "format": "date",
      "nullable": true,
      "description": "As entered; null when not given",
      "example": "2026-12-20"
    },
    "endTime": {
      "type": "string",
      "nullable": true,
      "description": "As entered; null when not given",
      "example": "05:00"
    },
    "startsAt": {
      "type": "string",
      "format": "date-time",
      "description": "The start as an exact moment (startDate + startTime in Nigeria time, UTC+1), for the countdown",
      "example": "2026-12-19T19:00:00.000Z"
    },
    "endsAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true,
      "description": "The end as an exact moment: endDate + endTime; startDate + endTime when there is no endDate; the end of endDate when there is no endTime; null when the event has no set end",
      "example": "2026-12-20T04:00:00.000Z"
    },
    "schedule": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/EventScheduleItem"
      },
      "description": "In date and time order"
    },
    "ticketTiers": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/TicketTier"
      }
    }
  }
}
```

### `EventScheduleItem`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "date": {
      "type": "string",
      "format": "date",
      "example": "2026-12-12"
    },
    "time": {
      "type": "string",
      "example": "10:00"
    },
    "title": {
      "type": "string",
      "example": "Opening Ceremony"
    },
    "state": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ogun"
        }
      }
    },
    "city": {
      "type": "string",
      "example": "Abeokuta"
    },
    "description": {
      "type": "string",
      "nullable": true
    }
  }
}
```

### `ExploreListingCard`
```json
{
  "type": "object",
  "description": "A listing card on the Explore page; any listing type",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "city_destination",
        "park_nature",
        "event_festival",
        "hotel_resort",
        "arts_culture"
      ],
      "description": "Which of the five card `details` (and detail pages) this is. Open it with GET /hospitality/explore/listings/{id}."
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "category": {
      "type": "string",
      "example": "cultural_traditional",
      "description": "Sub-category within the listing type"
    },
    "name": {
      "type": "string",
      "example": "Ojude Oba Festival"
    },
    "description": {
      "type": "string"
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Ijebu-Ode"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ogun"
        }
      }
    },
    "latitude": {
      "type": "number",
      "nullable": true
    },
    "longitude": {
      "type": "number",
      "nullable": true
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "startingPrice": {
      "type": "string",
      "nullable": true,
      "description": "Naira, decimal string with 2 places: the cheapest ticket (\"0.00\" when there are no tickets: free entry), the cheapest room per night for hotels, or the admission price for destinations. null when there is no price (a hotel with no rooms, a destination with no price).",
      "example": "80000.00"
    },
    "isFree": {
      "type": "boolean",
      "description": "startingPrice is 0.00: show Free Entry"
    },
    "priceUnit": {
      "type": "string",
      "enum": [
        "person",
        "night"
      ],
      "description": "night for hotels, person for the rest"
    },
    "availability": {
      "type": "object",
      "description": "Events: their start and end. Destinations with dates: startDate/endDate are its from/to dates. Everything else (and destinations without dates) is alwaysAvailable; arts & culture add their opening hours.",
      "properties": {
        "alwaysAvailable": {
          "type": "boolean",
          "description": "Show Always Available"
        },
        "startDate": {
          "type": "string",
          "format": "date",
          "nullable": true,
          "example": "2025-06-20"
        },
        "endDate": {
          "type": "string",
          "format": "date",
          "nullable": true,
          "example": "2025-06-21"
        },
        "startTime": {
          "type": "string",
          "nullable": true,
          "example": "10:00",
          "description": "Events only, Nigeria time"
        },
        "endTime": {
          "type": "string",
          "nullable": true,
          "example": "18:00",
          "description": "Events only, Nigeria time"
        },
        "startsAt": {
          "type": "string",
          "format": "date-time",
          "nullable": true,
          "description": "Events only"
        },
        "endsAt": {
          "type": "string",
          "format": "date-time",
          "nullable": true,
          "description": "Events only; null when the event has no set end"
        },
        "openingTime": {
          "type": "string",
          "nullable": true,
          "example": "09:00",
          "description": "Arts & Culture only"
        },
        "closingTime": {
          "type": "string",
          "nullable": true,
          "example": "17:00",
          "description": "Arts & Culture only"
        }
      }
    },
    "details": {
      "description": "The listing type's own card fields; `listingType` says which set",
      "oneOf": [
        {
          "title": "city_destination",
          "type": "object",
          "properties": {
            "fromDate": {
              "type": "string",
              "format": "date",
              "nullable": true
            },
            "toDate": {
              "type": "string",
              "format": "date",
              "nullable": true
            },
            "price": {
              "type": "string",
              "nullable": true,
              "description": "Admission, decimal string; null when not set",
              "example": "80000.00"
            },
            "expectedNumber": {
              "type": "integer",
              "nullable": true
            }
          }
        },
        {
          "title": "park_nature",
          "type": "object",
          "properties": {
            "ticketTierCount": {
              "type": "integer",
              "example": 3
            },
            "lowestTicketPrice": {
              "type": "string",
              "nullable": true,
              "description": "Cheapest ticket, decimal string; null when there are no tiers (free entry)",
              "example": "1000.00"
            }
          }
        },
        {
          "title": "event_festival",
          "type": "object",
          "properties": {
            "eventType": {
              "nullable": true,
              "description": "The event's sub-category. Send its `id` as `eventType` when creating or updating.",
              "allOf": [
                {
                  "$ref": "#/components/schemas/HospitalitySubCategory"
                }
              ]
            },
            "expectedAttendees": {
              "type": "integer",
              "nullable": true
            },
            "startDate": {
              "type": "string",
              "format": "date",
              "example": "2025-06-20"
            },
            "startTime": {
              "type": "string",
              "example": "10:00"
            },
            "endDate": {
              "type": "string",
              "format": "date",
              "nullable": true
            },
            "endTime": {
              "type": "string",
              "nullable": true
            },
            "startsAt": {
              "type": "string",
              "format": "date-time"
            },
            "endsAt": {
              "type": "string",
              "format": "date-time",
              "nullable": true
            },
            "ticketTierCount": {
              "type": "integer"
            },
            "lowestTicketPrice": {
              "type": "string",
              "nullable": true,
              "description": "null when there are no tiers (free entry)"
            }
          }
        },
        {
          "title": "hotel_resort",
          "type": "object",
          "properties": {
            "roomTypeCount": {
              "type": "integer",
              "example": 4
            },
            "lowestPricePerNight": {
              "type": "string",
              "nullable": true,
              "example": "35000.00"
            },
            "checkInTime": {
              "type": "string",
              "nullable": true,
              "example": "14:00"
            },
            "checkOutTime": {
              "type": "string",
              "nullable": true,
              "example": "12:00"
            }
          }
        },
        {
          "title": "arts_culture",
          "type": "object",
          "properties": {
            "openingTime": {
              "type": "string",
              "nullable": true,
              "example": "09:00"
            },
            "closingTime": {
              "type": "string",
              "nullable": true,
              "example": "17:00"
            },
            "ticketTierCount": {
              "type": "integer"
            },
            "lowestTicketPrice": {
              "type": "string",
              "nullable": true,
              "description": "null when there are no tiers (free entry)"
            }
          }
        }
      ]
    },
    "distanceKm": {
      "type": "number",
      "nullable": true,
      "description": "From the latitude/longitude sent, one decimal; null when none was sent",
      "example": 12.4
    },
    "isFavorite": {
      "type": "boolean",
      "description": "The caller has favourited it (fill the heart)"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

### `HospitalityCategory`
```json
{
  "type": "object",
  "nullable": true,
  "description": "The listing's top-level category, one per listing type, set automatically when the listing is created. Not the same as `category`, the sub-category within the type.",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "name": {
      "type": "string",
      "description": "Short label for cards and chips",
      "example": "Festival"
    },
    "fullName": {
      "type": "string",
      "example": "Events & Festivals"
    },
    "slug": {
      "type": "string",
      "enum": [
        "festival",
        "destination",
        "park",
        "hotel",
        "arts-culture"
      ],
      "description": "Use in GET /hospitality/explore?categories=",
      "example": "festival"
    }
  }
}
```

### `HospitalityCategoryWithCount`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "name": {
      "type": "string",
      "description": "Short label for cards and chips",
      "example": "Festival"
    },
    "fullName": {
      "type": "string",
      "example": "Events & Festivals"
    },
    "slug": {
      "type": "string",
      "enum": [
        "festival",
        "destination",
        "park",
        "hotel",
        "arts-culture"
      ],
      "description": "Use in GET /hospitality/explore?categories=",
      "example": "festival"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "event_festival",
        "city_destination",
        "park_nature",
        "hotel_resort",
        "arts_culture"
      ],
      "example": "event_festival"
    },
    "subCategories": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/HospitalitySubCategory"
      },
      "description": "In display order. Admins manage these."
    },
    "listingCount": {
      "type": "integer",
      "description": "Listings GET /hospitality/explore would return for this category with the same filters",
      "example": 4
    }
  }
}
```

### `HospitalityListingHost`
```json
{
  "type": "object",
  "properties": {
    "host": {
      "type": "object",
      "description": "The business running the listing",
      "properties": {
        "businessName": {
          "type": "string",
          "example": "Idanre Tours Ltd"
        }
      }
    },
    "isFavorite": {
      "type": "boolean",
      "description": "The caller has favourited this listing (fill the heart)"
    }
  }
}
```

### `HospitalitySubCategory`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "description": "Send as `eventType` when creating or updating an event"
    },
    "name": {
      "type": "string",
      "description": "Label for the form options and chips",
      "example": "Music & Entertainment"
    },
    "slug": {
      "type": "string",
      "description": "Send as `category` when creating or updating any listing except an event; use in GET /hospitality/explore?categories=<category slug>&subCategories=",
      "example": "music_entertainment"
    }
  }
}
```

### `HotelListingResponse`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "hotel_resort"
      ]
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "published"
      ]
    },
    "publishedAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true
    },
    "name": {
      "type": "string",
      "example": "Idanre Hill"
    },
    "category": {
      "type": "string",
      "example": "luxury_hotel"
    },
    "description": {
      "type": "string",
      "description": "The About text"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "postOnTimeline": {
      "type": "boolean"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ondo"
        }
      }
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Idanre"
    },
    "address": {
      "type": "string",
      "nullable": true
    },
    "latitude": {
      "type": "number",
      "nullable": true,
      "example": 7.1126
    },
    "longitude": {
      "type": "number",
      "nullable": true,
      "example": 5.1153
    },
    "phoneNumber": {
      "type": "string",
      "nullable": true,
      "example": "+2348031234567"
    },
    "email": {
      "type": "string",
      "nullable": true
    },
    "facebookUrl": {
      "type": "string",
      "nullable": true
    },
    "instagramUrl": {
      "type": "string",
      "nullable": true
    },
    "twitterUrl": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "galleryPhotoUrls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "In display order"
    },
    "promotionalVideoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    },
    "videoTourUrl": {
      "type": "string",
      "nullable": true
    },
    "checkInTime": {
      "type": "string",
      "example": "14:00"
    },
    "checkOutTime": {
      "type": "string",
      "example": "12:00"
    },
    "cancellationPolicy": {
      "type": "string",
      "enum": [
        "flexible",
        "moderate",
        "strict",
        "non_refundable"
      ]
    },
    "houseRules": {
      "type": "object",
      "properties": {
        "petsAllowed": {
          "type": "boolean"
        },
        "childrenWelcome": {
          "type": "boolean"
        },
        "smokingAllowed": {
          "type": "boolean"
        },
        "eventsAllowed": {
          "type": "boolean"
        }
      }
    },
    "additionalNote": {
      "type": "string",
      "nullable": true
    },
    "rooms": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/HotelRoom"
      },
      "description": "In display order"
    }
  }
}
```

### `HotelRoom`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "name": {
      "type": "string",
      "example": "Executive Room"
    },
    "pricePerNight": {
      "type": "string",
      "description": "Decimal string with 2 places",
      "example": "340000.00"
    },
    "description": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "maxGuests": {
      "type": "integer",
      "nullable": true,
      "example": 3
    },
    "roomCount": {
      "type": "integer",
      "nullable": true,
      "example": 12
    }
  }
}
```

### `ListingReview`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "rating": {
      "type": "number",
      "example": 4.7
    },
    "comment": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "reviewer": {
      "type": "object",
      "description": "Name and picture only; the reviewer's email and other account details are never shared.",
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "firstName": {
          "type": "string",
          "nullable": true,
          "example": "Charles"
        },
        "lastName": {
          "type": "string",
          "nullable": true,
          "example": "Akinwale"
        },
        "imgUrl": {
          "type": "string",
          "nullable": true
        }
      }
    }
  }
}
```

### `Pagination`
```json
{
  "type": "object",
  "properties": {
    "page": {
      "type": "integer",
      "example": 1
    },
    "limit": {
      "type": "integer",
      "example": 20
    },
    "total": {
      "type": "integer",
      "example": 42
    },
    "totalPages": {
      "type": "integer",
      "example": 3
    }
  }
}
```

### `ParkListingResponse`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "listingType": {
      "type": "string",
      "enum": [
        "park_nature"
      ]
    },
    "hospitalityCategory": {
      "$ref": "#/components/schemas/HospitalityCategory"
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "published"
      ]
    },
    "publishedAt": {
      "type": "string",
      "format": "date-time",
      "nullable": true
    },
    "name": {
      "type": "string",
      "example": "Idanre Hill"
    },
    "category": {
      "type": "string",
      "example": "national_park"
    },
    "description": {
      "type": "string",
      "description": "The About text"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "postOnTimeline": {
      "type": "boolean"
    },
    "state": {
      "type": "object",
      "nullable": true,
      "properties": {
        "id": {
          "type": "string",
          "format": "uuid"
        },
        "name": {
          "type": "string",
          "example": "Ondo"
        }
      }
    },
    "city": {
      "type": "string",
      "nullable": true,
      "example": "Idanre"
    },
    "address": {
      "type": "string",
      "nullable": true
    },
    "latitude": {
      "type": "number",
      "nullable": true,
      "example": 7.1126
    },
    "longitude": {
      "type": "number",
      "nullable": true,
      "example": 5.1153
    },
    "phoneNumber": {
      "type": "string",
      "nullable": true,
      "example": "+2348031234567"
    },
    "email": {
      "type": "string",
      "nullable": true
    },
    "facebookUrl": {
      "type": "string",
      "nullable": true
    },
    "instagramUrl": {
      "type": "string",
      "nullable": true
    },
    "twitterUrl": {
      "type": "string",
      "nullable": true
    },
    "amenities": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "coverPhotoUrl": {
      "type": "string",
      "nullable": true
    },
    "galleryPhotoUrls": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "In display order"
    },
    "promotionalVideoUrl": {
      "type": "string",
      "nullable": true
    },
    "rating": {
      "$ref": "#/components/schemas/RatingSummary"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    },
    "updatedAt": {
      "type": "string",
      "format": "date-time"
    },
    "ticketTiers": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/TicketTier"
      }
    }
  }
}
```

### `RatingSummary`
```json
{
  "type": "object",
  "properties": {
    "average": {
      "type": "number",
      "nullable": true,
      "description": "Average rating to one decimal place; null when there are no reviews",
      "example": 4.3
    },
    "count": {
      "type": "integer",
      "example": 324
    }
  }
}
```

### `TicketTier`
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "name": {
      "type": "string",
      "example": "VVIP"
    },
    "price": {
      "type": "string",
      "description": "Decimal string with 2 places",
      "example": "340000.00"
    },
    "availableQuantity": {
      "type": "integer",
      "example": 50
    },
    "description": {
      "type": "string",
      "nullable": true
    }
  }
}
```

### `ValidationErrorResponse`
```json
{
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "example": false
    },
    "statusCode": {
      "type": "number",
      "example": 400
    },
    "message": {
      "type": "string",
      "example": "Validation failed"
    },
    "data": {
      "type": "object",
      "nullable": true
    },
    "errors": {
      "type": "object",
      "additionalProperties": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "example": {
        "email": [
          "Please enter a valid email address"
        ]
      }
    }
  }
}
```

## Referenced common responses

### `AccountNotActive`
```json
{
  "description": "The account has been deleted, disabled or is otherwise not active",
  "content": {
    "application/json": {
      "schema": {
        "$ref": "#/components/schemas/ErrorResponse"
      },
      "examples": {
        "deleted": {
          "summary": "Account deleted",
          "value": {
            "success": false,
            "statusCode": 403,
            "message": "Your account has been deleted. Please contact support at support@kadamora.com for assistance.",
            "data": null,
            "errors": null
          }
        },
        "disabled": {
          "summary": "Account disabled",
          "value": {
            "success": false,
            "statusCode": 403,
            "message": "Your account has been disabled. Please contact support at support@kadamora.com for assistance.",
            "data": null,
            "errors": null
          }
        },
        "inactive": {
          "summary": "Account inactive",
          "value": {
            "success": false,
            "statusCode": 403,
            "message": "Your account is currently inactive. Please contact support at support@kadamora.com for assistance.",
            "data": null,
            "errors": null
          }
        }
      }
    }
  }
}
```

### `SessionUnauthorized`
```json
{
  "description": "No valid session: the token is missing, malformed, invalid or expired, or the account isn't verified",
  "content": {
    "application/json": {
      "schema": {
        "$ref": "#/components/schemas/ErrorResponse"
      },
      "examples": {
        "missingToken": {
          "summary": "No Authorization header",
          "value": {
            "success": false,
            "statusCode": 401,
            "message": "Authorization token not found",
            "data": null,
            "errors": null
          }
        },
        "malformedToken": {
          "summary": "Empty or malformed Bearer value",
          "value": {
            "success": false,
            "statusCode": 401,
            "message": "Token not provided or malformed",
            "data": null,
            "errors": null
          }
        },
        "expiredToken": {
          "summary": "Access token expired: refresh it",
          "value": {
            "success": false,
            "statusCode": 401,
            "message": "Token expired",
            "data": null,
            "errors": null
          }
        },
        "invalidToken": {
          "summary": "Bad signature or payload",
          "value": {
            "success": false,
            "statusCode": 401,
            "message": "Invalid token",
            "data": null,
            "errors": null
          }
        },
        "unknownUser": {
          "summary": "No such user, or not verified",
          "value": {
            "success": false,
            "statusCode": 401,
            "message": "User not found or inactive",
            "data": null,
            "errors": null
          }
        }
      }
    }
  }
}
```

### `TooManyRequests`
```json
{
  "description": "Rate limit exceeded. Retry after the time given in the `RateLimit` header.",
  "headers": {
    "RateLimit": {
      "schema": {
        "type": "string"
      },
      "description": "Remaining quota and reset time (IETF draft-7)"
    },
    "RateLimit-Policy": {
      "schema": {
        "type": "string"
      },
      "description": "The limit and window applied"
    }
  },
  "content": {
    "application/json": {
      "schema": {
        "$ref": "#/components/schemas/ErrorResponse"
      },
      "example": {
        "success": false,
        "statusCode": 429,
        "message": "Too many requests. Please try again later.",
        "data": null,
        "errors": null
      }
    }
  }
}
```

## Explore implementation notes

- The unified `GET /hospitality/explore` endpoint replaces separate per-type browse endpoints. Filter one type by passing its `categories` slug.
- Use `GET /hospitality/explore/categories` to load category chips, sub-category chips, and listing counts; do not hard-code admin-managed sub-categories.
- For an events page, use `categories=festival&sort=soonest`.
- Listing cards use a shared structure. Use `listingType` to determine which type-specific `details` are present.
- Query filters combine with AND. Blank values are treated as omitted, and unknown query parameters are rejected.
