{
  "openapi": "3.0.0",
  "info": {
    "title": "Kadamora API: Hospitality & Tour",
    "version": "1.0.0",
    "description": "**Hospitality & Tour**: Hospitality & Tour endpoints. Get an access token from `POST /auth/login` (Authentication definition) and use **Authorize**; the token is kept when you switch definitions.\n\nKadamora Real Estate Platform API Documentation\n\n**Authentication** — send `Authorization: Bearer \u003CaccessToken\u003E`. Access tokens are short-lived\n(`JWT_EXPIRES_IN`, default 15m); when a request returns 401, exchange the refresh token at\n`POST /auth/refresh` (refresh tokens are single-use and rotated). Changing or resetting the password\nrevokes every refresh token, so the client must log in again.\n\n**Rate limits** — all endpoints return `429 Too Many Requests` when a limit is hit, with\n`RateLimit` / `RateLimit-Policy` headers. Limits (per 15 minutes unless noted):\n- Whole API: 300 requests/minute per logged-in user (per IP when not logged in), and 1500/minute per IP in total\n- `signup`, `login`, `refresh`: 20 per IP; `login` also 10 failed attempts per email\n- `forgot-password`, `resend-verification`: 5 per email\n- `verify-account`, `verify-otp`, `reset-password`: 5 failed attempts per email\n- `upload`: 30 per user; `contact` and `tenants/accept-invitation`: 10 per hour per IP\n- `messages/send`, timeline comments, writing or commenting on blogs, and making bookings: 20 per minute per user\n- Transaction PIN: 3 wrong PINs in a row lock it for 1 hour (`423`); reset codes: 1 per minute and 5 per 24 hours\n- Failed logins: 10 per email per IP, and 100 per email per hour across all IPs\n\n**Agent approval** — creating or editing listings, creating managed properties and inviting tenants\nrequire an approved agent (403 otherwise). Listings of agents who are not approved are not public.\n\n**Pagination** — list endpoints accept `page` (min 1) and `limit` (1-100).\n\n**Errors** — every error from the API is JSON in the `ErrorResponse` shape\n(`success`, `statusCode`, `message`, `data`, `errors`). Validation errors (400) list the failing fields in `errors`.\n- `400` bad input, including ids that are not UUIDs, values too long for their field, bad dates and malformed\n  JSON or multipart bodies; `409` duplicates, or a reference to something that does not exist\n- `413` body or file too large; `415` unsupported charset or encoding\n- `500` a bug on our side: the message ends with `(reference xxxxxxxx)`; quote it when reporting the problem\n- `502` / `503` a service we depend on (database, file storage, payments) is briefly unavailable;\n  `503` carries `Retry-After` (seconds). Safe to retry.\n\nWhile the server restarts (e.g. during a deploy), the hosting platform itself may answer `502`/`503`/`504`\nwith an **HTML** page, not JSON: clients should not assume every error body is JSON, and should retry."
  },
  "servers": [
    {
      "url": "/api/v1",
      "description": "API v1"
    }
  ],
  "components": {
    "responses": {
      "BadRequest": {
        "description": "Validation failed or malformed request",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ValidationErrorResponse"
            }
          }
        }
      },
      "Unauthorized": {
        "description": "Missing, invalid or expired access token",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "Forbidden": {
        "description": "Authenticated but not allowed (wrong role, not the owner, or account not active)",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "NotFound": {
        "description": "Resource not found (also returned when it exists but belongs to another user)",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "PayloadTooLarge": {
        "description": "One or more uploaded files are over the size limit (images 5MB, videos 50MB, documents 10MB per file). Every file is checked before anything is stored: if any is too large, nothing is uploaded and `errors` lists each one under its form field, with its position, name and size. Also returned for a JSON body over 1MB (without `errors`).",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "success": {
                  "type": "boolean",
                  "example": false
                },
                "statusCode": {
                  "type": "number",
                  "example": 413
                },
                "message": {
                  "type": "string",
                  "example": "2 files are too large, so nothing was uploaded"
                },
                "data": {
                  "type": "object",
                  "nullable": true,
                  "example": null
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
                    "files": [
                      "File 2 (beach.jpg) is 7.2MB. Images must be 5MB or smaller",
                      "File 4 (pool.png) is 12.0MB. Images must be 5MB or smaller"
                    ]
                  }
                }
              }
            }
          }
        }
      },
      "TooManyRequests": {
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
      },
      "SessionUnauthorized": {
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
      },
      "AccountNotActive": {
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
    },
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "ErrorResponse": {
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
      },
      "ValidationErrorResponse": {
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
      },
      "AuthTokensResponse": {
        "type": "object",
        "properties": {
          "accessToken": {
            "type": "string"
          },
          "refreshToken": {
            "type": "string",
            "description": "Single-use; rotated on every refresh"
          },
          "accessTokenExpiresAt": {
            "type": "string",
            "format": "date-time"
          },
          "refreshTokenExpiresAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "SuccessResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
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
      },
      "Pagination": {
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
      },
      "MediaFile": {
        "type": "object",
        "description": "A file uploaded by the caller. width/height are set for images and videos; duration for videos.",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "url": {
            "type": "string",
            "format": "url",
            "example": "https://res.cloudinary.com/\u003Ccloud\u003E/image/upload/v1700000000/kadamora/images/\u003Cid\u003E.jpg"
          },
          "type": {
            "type": "string",
            "enum": [
              "image",
              "video",
              "raw"
            ]
          },
          "format": {
            "type": "string",
            "nullable": true,
            "example": "jpg"
          },
          "mimeType": {
            "type": "string",
            "example": "image/jpeg"
          },
          "bytes": {
            "type": "integer",
            "example": 2481152
          },
          "width": {
            "type": "integer",
            "nullable": true,
            "example": 3024
          },
          "height": {
            "type": "integer",
            "nullable": true,
            "example": 4032
          },
          "duration": {
            "type": "number",
            "nullable": true,
            "description": "Seconds, videos only"
          },
          "originalFilename": {
            "type": "string",
            "nullable": true,
            "example": "IMG_2033.jpg"
          },
          "source": {
            "type": "string",
            "description": "general = POST /upload (images), video = POST /upload/video, document = POST /upload/document",
            "enum": [
              "general",
              "video",
              "document",
              "timeline_post",
              "timeline_announcement",
              "timeline_event"
            ]
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "LoginDto": {
        "type": "object",
        "required": [
          "email",
          "password"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "password": {
            "type": "string"
          }
        }
      },
      "RegisterDto": {
        "type": "object",
        "required": [
          "email",
          "firstName",
          "lastName",
          "password",
          "isTermsAccepted",
          "phoneNumber",
          "countryId",
          "city"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "firstName": {
            "type": "string",
            "minLength": 2
          },
          "lastName": {
            "type": "string",
            "minLength": 2
          },
          "password": {
            "type": "string",
            "minLength": 8
          },
          "isTermsAccepted": {
            "type": "boolean"
          },
          "phoneNumber": {
            "type": "string",
            "minLength": 7
          },
          "countryId": {
            "type": "string",
            "format": "uuid",
            "description": "A country id from GET /locations/countries"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "State or province: an id from GET /locations/countries/{countryId}/states. Required unless that list is empty for the country"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "example": "Ikeja",
            "description": "The city's name as text. Suggest names from GET /locations/countries/{countryId}/cities, and accept others"
          }
        }
      },
      "VerifyAccountDto": {
        "type": "object",
        "required": [
          "email",
          "otp"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "otp": {
            "type": "string",
            "minLength": 4,
            "maxLength": 12,
            "example": "A7K2QX",
            "description": "The 6-character code from the verification email (case-insensitive). Single use, valid for 1 hour."
          }
        }
      },
      "ResendVerificationDto": {
        "type": "object",
        "required": [
          "email"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          }
        }
      },
      "ForgotPasswordDto": {
        "type": "object",
        "required": [
          "email"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          }
        }
      },
      "VerifyOtpDto": {
        "type": "object",
        "required": [
          "email",
          "otp"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "otp": {
            "type": "string",
            "example": "Q4M9ZT",
            "description": "6-character code from the reset email (case-insensitive), valid for 15 minutes"
          }
        }
      },
      "ResetPasswordDto": {
        "type": "object",
        "required": [
          "email",
          "newPassword",
          "confirmPassword",
          "otp"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "newPassword": {
            "type": "string",
            "minLength": 8,
            "description": "At least one uppercase letter and one of !@#$%^&*"
          },
          "confirmPassword": {
            "type": "string",
            "minLength": 8
          },
          "otp": {
            "type": "string",
            "example": "Q4M9ZT"
          }
        }
      },
      "ChangePasswordDto": {
        "type": "object",
        "required": [
          "oldPassword",
          "newPassword"
        ],
        "properties": {
          "oldPassword": {
            "type": "string"
          },
          "newPassword": {
            "type": "string",
            "minLength": 8,
            "description": "At least one uppercase letter and one of !@#$%^&*"
          }
        }
      },
      "UpdateAccountDto": {
        "type": "object",
        "properties": {
          "firstName": {
            "type": "string",
            "minLength": 2
          },
          "lastName": {
            "type": "string",
            "minLength": 2
          },
          "phoneNumber": {
            "type": "string"
          },
          "imgUrl": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "example": "https://res.cloudinary.com/demo/image/upload/avatar.jpg",
            "description": "A new picture must be an image you uploaded through POST /upload; sending your current picture unchanged is allowed"
          },
          "countryId": {
            "type": "string",
            "format": "uuid",
            "description": "A country id from GET /locations/countries. Changing it needs stateId (unless the country has no states) and city too"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "State or province: an id from GET /locations/countries/{countryId}/states. Changing it needs city too"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "example": "Ikeja",
            "description": "The city's name as text. Suggest names from GET /locations/countries/{countryId}/cities, and accept others"
          }
        }
      },
      "AccountResponse": {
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
            "example": "Success"
          },
          "data": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "email": {
                "type": "string",
                "format": "email"
              },
              "firstName": {
                "type": "string",
                "nullable": true
              },
              "lastName": {
                "type": "string",
                "nullable": true
              },
              "phoneNumber": {
                "type": "string",
                "nullable": true
              },
              "imgUrl": {
                "type": "string",
                "format": "uri",
                "nullable": true
              },
              "country": {
                "type": "object",
                "nullable": true,
                "description": "Null for accounts created before sign-up asked for a location",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "name": {
                    "type": "string",
                    "example": "Nigeria"
                  },
                  "code": {
                    "type": "string",
                    "example": "NG"
                  }
                }
              },
              "state": {
                "type": "object",
                "nullable": true,
                "description": "State or province; also null when the country has none",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "name": {
                    "type": "string",
                    "example": "Lagos"
                  },
                  "code": {
                    "type": "string",
                    "nullable": true,
                    "example": "LA"
                  }
                }
              },
              "city": {
                "type": "string",
                "nullable": true,
                "example": "Ikeja"
              },
              "roles": {
                "type": "array",
                "items": {
                  "type": "string"
                }
              },
              "role": {
                "type": "string",
                "example": "user"
              },
              "isVerified": {
                "type": "boolean"
              },
              "lastLoginAt": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              },
              "createdAt": {
                "type": "string",
                "format": "date-time",
                "description": "Only in GET /auth/account"
              },
              "updatedAt": {
                "type": "string",
                "format": "date-time"
              },
              "message": {
                "type": "string",
                "description": "Only after an update: the fields that changed"
              }
            }
          }
        }
      },
      "RefreshTokenDto": {
        "type": "object",
        "required": [
          "refreshToken"
        ],
        "properties": {
          "refreshToken": {
            "type": "string",
            "description": "The refresh token obtained during login"
          }
        }
      },
      "PropertyMediaDto": {
        "type": "object",
        "required": [
          "url",
          "mediaType"
        ],
        "properties": {
          "url": {
            "type": "string",
            "format": "url",
            "description": "Your own upload: an image from POST /upload when mediaType is image, a video from POST /upload/video when it is video"
          },
          "altText": {
            "type": "string"
          },
          "mediaType": {
            "type": "string",
            "enum": [
              "image",
              "video"
            ]
          },
          "sortOrder": {
            "type": "number"
          }
        }
      },
      "FacilitiesDto": {
        "type": "object",
        "required": [
          "livingRooms",
          "bedrooms",
          "bathrooms",
          "kitchens",
          "stores"
        ],
        "properties": {
          "livingRooms": {
            "type": "number",
            "minimum": 0
          },
          "bedrooms": {
            "type": "number",
            "minimum": 0
          },
          "bathrooms": {
            "type": "number",
            "minimum": 0
          },
          "kitchens": {
            "type": "number",
            "minimum": 0
          },
          "stores": {
            "type": "number",
            "minimum": 0
          }
        }
      },
      "CreatePropertyDto": {
        "type": "object",
        "required": [
          "title",
          "description",
          "location",
          "countryId",
          "stateId",
          "propertyType",
          "propertyCategory",
          "categoryType",
          "propertySubType",
          "furnishingStatus",
          "price",
          "amenities",
          "media"
        ],
        "properties": {
          "title": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "countryId": {
            "type": "string",
            "format": "uuid"
          },
          "stateId": {
            "type": "string",
            "format": "uuid"
          },
          "propertyType": {
            "type": "string",
            "enum": [
              "rent",
              "lease",
              "sell",
              "short_let"
            ]
          },
          "propertyCategory": {
            "type": "string",
            "enum": [
              "affordable",
              "luxurious",
              "ultra_luxurious"
            ]
          },
          "categoryType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial",
              "mixed_use",
              "land_listing",
              "others"
            ]
          },
          "propertySubType": {
            "type": "string",
            "enum": [
              "duplex",
              "apartment",
              "bungalow"
            ]
          },
          "furnishingStatus": {
            "type": "string",
            "enum": [
              "furnished",
              "unfurnished",
              "partly_furnished"
            ]
          },
          "facilities": {
            "$ref": "#/components/schemas/FacilitiesDto"
          },
          "price": {
            "type": "number",
            "minimum": 0
          },
          "serviceCharge": {
            "type": "number",
            "minimum": 0
          },
          "additionalCharges": {
            "type": "string"
          },
          "paymentTerm": {
            "type": "string",
            "enum": [
              "monthly",
              "quarterly",
              "biannually",
              "annually"
            ]
          },
          "weeklyRate": {
            "type": "number"
          },
          "monthlyRate": {
            "type": "number"
          },
          "minimumNightsStay": {
            "type": "number"
          },
          "houseRule": {
            "type": "string"
          },
          "size": {
            "type": "string"
          },
          "leaseDuration": {
            "type": "number"
          },
          "renewalOption": {
            "type": "boolean"
          },
          "maintenanceCharge": {
            "type": "string"
          },
          "availablePropertyDocuments": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "maintenanceResponsibility": {
            "type": "string",
            "enum": [
              "landlord",
              "tenant",
              "shared"
            ]
          },
          "amenities": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "securityDeposit": {
            "type": "string"
          },
          "propertyConditions": {
            "type": "string",
            "enum": [
              "new",
              "renovated",
              "fairly_used",
              "under_construction"
            ]
          },
          "otherCharges": {
            "type": "string"
          },
          "negotiable": {
            "type": "boolean"
          },
          "media": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/PropertyMediaDto"
            }
          }
        }
      },
      "UpdatePropertyDto": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "countryId": {
            "type": "string",
            "format": "uuid"
          },
          "stateId": {
            "type": "string",
            "format": "uuid"
          },
          "propertyType": {
            "type": "string",
            "enum": [
              "rent",
              "lease",
              "sell",
              "short_let"
            ]
          },
          "propertyCategory": {
            "type": "string",
            "enum": [
              "affordable",
              "luxurious",
              "ultra_luxurious"
            ]
          },
          "categoryType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial",
              "mixed_use",
              "land_listing",
              "others"
            ]
          },
          "propertySubType": {
            "type": "string",
            "enum": [
              "duplex",
              "apartment",
              "bungalow"
            ]
          },
          "furnishingStatus": {
            "type": "string",
            "enum": [
              "furnished",
              "unfurnished",
              "partly_furnished"
            ]
          },
          "facilities": {
            "$ref": "#/components/schemas/FacilitiesDto"
          },
          "price": {
            "type": "number",
            "minimum": 0
          },
          "serviceCharge": {
            "type": "number",
            "minimum": 0
          },
          "additionalCharges": {
            "type": "string"
          },
          "paymentTerm": {
            "type": "string",
            "enum": [
              "monthly",
              "quarterly",
              "biannually",
              "annually"
            ]
          },
          "amenities": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "negotiable": {
            "type": "boolean"
          },
          "media": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/PropertyMediaDto"
            }
          }
        }
      },
      "RegisterAgentDto": {
        "type": "object",
        "required": [
          "agencyCompanyName",
          "position",
          "yearsOfExperience",
          "areaOfOperation"
        ],
        "properties": {
          "agencyCompanyName": {
            "type": "string",
            "minLength": 2
          },
          "position": {
            "type": "string",
            "enum": [
              "independent_realtor",
              "sales_agent",
              "developer",
              "broker"
            ]
          },
          "yearsOfExperience": {
            "type": "number",
            "minimum": 0,
            "maximum": 50
          },
          "areaOfOperation": {
            "type": "string",
            "minLength": 2
          },
          "registrationLicenseNumber": {
            "type": "string"
          },
          "bio": {
            "type": "string"
          },
          "website": {
            "type": "string",
            "format": "url"
          },
          "linkedinProfile": {
            "type": "string",
            "format": "url"
          }
        }
      },
      "RegisterEventBusinessDto": {
        "type": "object",
        "required": [
          "businessName",
          "businessPhoneNumber",
          "address",
          "stateId",
          "bankName",
          "bankCode",
          "accountNumber",
          "acceptTerms"
        ],
        "properties": {
          "businessName": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "example": "Monaliza"
          },
          "businessPhoneNumber": {
            "type": "string",
            "pattern": "^\\+?[0-9]{7,15}$",
            "example": "+2348012345678"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "example": "12 Adetokunbo Ademola Crescent, Wuse 2"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "From GET /locations/countries/{countryId}/states"
          },
          "bankName": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "example": "Wema Bank"
          },
          "bankCode": {
            "type": "string",
            "pattern": "^[0-9A-Za-z]{1,10}$",
            "description": "From GET /payments/banks",
            "example": "035"
          },
          "accountNumber": {
            "type": "string",
            "pattern": "^[0-9]{10}$",
            "example": "0122367890"
          },
          "acceptTerms": {
            "type": "boolean",
            "enum": [true],
            "description": "Must be true"
          },
          "marketingOptIn": {
            "type": "boolean",
            "default": false
          }
        }
      },
      "EventBusiness": {
        "type": "object",
        "description": "A business owner's business details (the payout account is at GET /hospitality/business/bank-account)",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "businessName": {
            "type": "string",
            "example": "Monaliza"
          },
          "businessPhoneNumber": {
            "type": "string",
            "example": "+2348012345678"
          },
          "address": {
            "type": "string",
            "example": "12 Adetokunbo Ademola Crescent, Wuse 2"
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
                "example": "FCT"
              }
            }
          },
          "marketingOptIn": {
            "type": "boolean",
            "example": false
          },
          "termsAcceptedAt": {
            "type": "string",
            "format": "date-time"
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
      },
      "EventBusinessRegistered": {
        "type": "object",
        "description": "Returned once business details are saved",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "businessName": {
            "type": "string",
            "example": "Monaliza"
          },
          "businessPhoneNumber": {
            "type": "string",
            "example": "+2348012345678"
          },
          "address": {
            "type": "string",
            "example": "12 Adetokunbo Ademola Crescent, Wuse 2"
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
                "example": "FCT"
              }
            }
          },
          "bankName": {
            "type": "string",
            "example": "Wema Bank"
          },
          "accountNumber": {
            "type": "string",
            "example": "0122367890"
          },
          "accountName": {
            "type": "string",
            "description": "As returned by the bank",
            "example": "MONALIZA ENTERPRISES"
          },
          "marketingOptIn": {
            "type": "boolean",
            "example": false
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "roles": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "The user's roles after saving: now includes business_owner",
            "example": [
              "user",
              "business_owner"
            ]
          }
        }
      },
      "EventBusinessBankAccount": {
        "type": "object",
        "description": "The account a business owner's earnings are paid into",
        "properties": {
          "bankName": {
            "type": "string",
            "example": "Wema Bank"
          },
          "bankCode": {
            "type": "string",
            "description": "Matches GET /payments/banks",
            "example": "035"
          },
          "accountNumber": {
            "type": "string",
            "example": "0122367890"
          },
          "accountName": {
            "type": "string",
            "description": "As returned by the bank when the account was verified",
            "example": "MONALIZA ENTERPRISES"
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "CreateDestinationListingDto": {
        "type": "object",
        "description": "Plain text only: HTML tags are rejected. Strings are trimmed; single-line fields have inner whitespace collapsed. For optional fields, null or an empty string means not provided. Unknown fields are rejected.",
        "required": [
          "name",
          "category",
          "description",
          "stateId",
          "city",
          "address",
          "latitude",
          "longitude",
          "phoneNumber",
          "coverPhotoUrl",
          "galleryPhotoUrls"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "description": "Must contain letters. Must be unique among the business's Cities & Destinations listings (case-insensitive), otherwise 409.",
            "example": "Olumo Rock"
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/destinations/sub-categories",
            "example": "natural_landmark"
          },
          "fromDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "Calendar date (YYYY-MM-DD) that exists, within 3 years from today. Send together with toDate, or neither.",
            "example": "2026-11-01"
          },
          "toDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "Calendar date (YYYY-MM-DD). Not before fromDate, not in the past, and within 3 years from today.",
            "example": "2026-11-30"
          },
          "price": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "maximum": 9999999999.99,
            "multipleOf": 0.01,
            "description": "At most 2 decimal places",
            "example": 5000
          },
          "expectedNumber": {
            "type": "integer",
            "nullable": true,
            "minimum": 1,
            "maximum": 1000000,
            "example": 200
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000,
            "description": "Must contain letters. Line breaks are kept.",
            "example": "A historic granite outcrop overlooking Abeokuta."
          },
          "tags": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 30
            },
            "description": "Duplicates are removed (case-insensitive)",
            "example": [
              "history",
              "hiking"
            ]
          },
          "postOnTimeline": {
            "type": "boolean",
            "nullable": true,
            "default": false
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state, from GET /locations/countries/{countryId}/states"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Abeokuta"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "description": "Must contain letters",
            "example": "Ikija, Abeokuta"
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14,
            "description": "Map pin; must be in Nigeria",
            "example": 7.1608
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15,
            "description": "Map pin; must be in Nigeria",
            "example": 3.3483
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number. Accepts 08031234567, 0803 123 4567, 2348031234567 or +2348031234567; stored and returned as +2348031234567.",
            "example": "08031234567"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "maxLength": 254,
            "description": "A real address: domain with a TLD, no display name or IP host. The domain must exist and accept mail (checked in DNS). Stored in lowercase.",
            "example": "info@olumorock.ng"
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to a Facebook page or profile (facebook.com/\u003Cname\u003E, profile.php?id=\u003Cid\u003E or people/\u003Cname\u003E/\u003Cid\u003E). Posts, groups, share and search links are rejected. https:// may be omitted; returned as https://www.facebook.com/\u003Cname\u003E.",
            "example": "https://www.facebook.com/olumorock"
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an Instagram profile (instagram.com/\u003Chandle\u003E). Posts, reels and other pages are rejected; tracking parameters are dropped. Returned as https://www.instagram.com/\u003Chandle\u003E.",
            "example": "https://instagram.com/olumorock"
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an X (Twitter) profile on x.com or twitter.com (handle up to 15 letters, digits or _). Posts and other pages are rejected. Returned as https://x.com/\u003Chandle\u003E.",
            "example": "https://x.com/olumorock"
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50
            },
            "description": "Preset chips or custom names. Duplicates are removed (case-insensitive).",
            "example": [
              "Beach",
              "Parking Space"
            ]
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "PNG or JPG URL returned by POST /upload or listed by GET /upload/mine. Must be your own upload, at most 5MB, landscape (wider than tall) and at least 800 pixels wide and 400 pixels tall; any larger size is fine."
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "PNG or JPG URLs returned by POST /upload or listed by GET /upload/mine, in display order. Each must be your own upload, at most 5MB, any shape, with each side at least 400 pixels; any larger size is fine. Must not include the cover photo."
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "MP4, MOV or WebM URL returned by POST /upload/video or listed by GET /upload/mine. Must be your own upload with a playable video track, 5 seconds to 5 minutes long, at least 480p, at most 50MB."
          }
        }
      },
      "RatingSummary": {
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
      },
      "DestinationListingResponse": {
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
      },
      "DestinationListingSummary": {
        "type": "object",
        "description": "A listing card on the Cities & Destinations page",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Idanre Hill"
          },
          "hospitalityCategory": {
            "$ref": "#/components/schemas/HospitalityCategory"
          },
          "category": {
            "type": "string",
            "example": "natural_landmark"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "published"
            ]
          },
          "description": {
            "type": "string"
          },
          "city": {
            "type": "string",
            "nullable": true,
            "example": "Idanre"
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
            "example": "105000.00"
          },
          "coverPhotoUrl": {
            "type": "string",
            "nullable": true
          },
          "rating": {
            "$ref": "#/components/schemas/RatingSummary"
          },
          "isFavorite": {
            "type": "boolean",
            "description": "Browse pages (/hospitality/explore/...) only: the caller has favourited it. Not on My Listings."
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "UpdateDestinationListingDto": {
        "type": "object",
        "description": "Partial update with the same rules as CreateDestinationListingDto. Leave a field out to keep it. Fields marked nullable can be cleared with null or an empty string; the others can be changed but not cleared. At least one field is required. Unknown fields are rejected.",
        "minProperties": 1,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/destinations/sub-categories",
            "example": "cultural_hub"
          },
          "fromDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "After the update both dates must be set or both empty: send null for both to clear them. Within 3 years from today."
          },
          "toDate": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "price": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "maximum": 9999999999.99,
            "multipleOf": 0.01
          },
          "expectedNumber": {
            "type": "integer",
            "nullable": true,
            "minimum": 1,
            "maximum": 1000000
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000
          },
          "tags": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "maxLength": 30
            },
            "description": "Replaces all tags; [] removes them"
          },
          "postOnTimeline": {
            "type": "boolean"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number; stored as +234..."
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "amenities": {
            "type": "array",
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Replaces all amenities; [] removes them"
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "Replaces the cover photo; your own upload, at most 5MB, landscape, at least 800x400. Photos already on the listing can be sent back unchanged without being re-checked against these sizes"
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Replaces the whole gallery; your own uploads, must not include the cover photo"
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Replaces the video; null removes it"
          }
        },
        "example": {
          "name": "Idanre Hills",
          "price": 80000,
          "email": null,
          "promotionalVideoUrl": null
        }
      },
      "CreateListingReviewDto": {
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
      },
      "ListingReview": {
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
      },
      "UpdateAgentDto": {
        "type": "object",
        "properties": {
          "agencyCompanyName": {
            "type": "string",
            "minLength": 2
          },
          "yearsOfExperience": {
            "type": "number",
            "minimum": 0,
            "maximum": 50
          },
          "areaOfOperation": {
            "type": "string",
            "minLength": 2
          },
          "registrationLicenseNumber": {
            "type": "string"
          },
          "bio": {
            "type": "string"
          },
          "website": {
            "type": "string",
            "format": "url"
          },
          "linkedinProfile": {
            "type": "string",
            "format": "url"
          }
        }
      },
      "UploadDocumentDto": {
        "type": "object",
        "required": [
          "governmentId"
        ],
        "description": "Values are document references returned by POST /upload/kyc (private storage), not URLs. References must belong to the caller. Changing documents after approval sends the agent back to review.",
        "properties": {
          "governmentId": {
            "type": "array",
            "minItems": 1,
            "maxItems": 5,
            "items": {
              "type": "string",
              "example": "kyc:image:jpg:kadamora/kyc/\u003CuserId\u003E/\u003CfileId\u003E"
            }
          },
          "businessCertificate": {
            "type": "array",
            "maxItems": 5,
            "items": {
              "type": "string"
            }
          },
          "proofOfAddress": {
            "type": "array",
            "maxItems": 5,
            "items": {
              "type": "string"
            }
          }
        }
      },
      "CreatePropertyCompleteDto": {
        "type": "object",
        "required": [
          "role",
          "name",
          "categoryType",
          "address",
          "estateManagerEmail",
          "bankName",
          "accountNumber",
          "accountName"
        ],
        "properties": {
          "role": {
            "type": "string",
            "enum": [
              "owner",
              "agent",
              "manager"
            ]
          },
          "name": {
            "type": "string",
            "minLength": 3
          },
          "categoryType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial",
              "mixed_use",
              "others"
            ]
          },
          "address": {
            "type": "string",
            "minLength": 5
          },
          "estateManagerEmail": {
            "type": "string",
            "format": "email"
          },
          "bankName": {
            "type": "string"
          },
          "accountNumber": {
            "type": "string"
          },
          "accountName": {
            "type": "string"
          }
        }
      },
      "PropertyResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "title": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "price": {
            "type": "number"
          },
          "propertyType": {
            "type": "string"
          },
          "propertyCategory": {
            "type": "string"
          },
          "media": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/PropertyMediaDto"
            }
          }
        }
      },
      "UpdatePropertyManagementDto": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "minLength": 3
          },
          "categoryType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial",
              "mixed_use",
              "others"
            ]
          },
          "address": {
            "type": "string",
            "minLength": 5
          }
        }
      },
      "UpdatePropertySettingsDto": {
        "type": "object",
        "properties": {
          "bankName": {
            "type": "string",
            "maxLength": 100
          },
          "accountNumber": {
            "type": "string",
            "pattern": "^[0-9]{6,20}$"
          },
          "accountName": {
            "type": "string",
            "maxLength": 150
          },
          "currentPassword": {
            "type": "string",
            "description": "Required when changing bankName, accountNumber or accountName. The account owner is emailed when bank details change."
          },
          "autoPaymentReminder": {
            "type": "boolean"
          },
          "emailNewMaintenanceRequests": {
            "type": "boolean"
          },
          "emailPaymentNotifications": {
            "type": "boolean"
          },
          "emailRentExpiryAlerts": {
            "type": "boolean"
          },
          "emailInspectionReminders": {
            "type": "boolean"
          },
          "smsEmergencyMaintenance": {
            "type": "boolean"
          }
        }
      },
      "TenantInviteDto": {
        "type": "object",
        "required": [
          "propertyType",
          "amount",
          "paymentFrequency",
          "rentStartDate"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email"
          },
          "propertyType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial"
            ]
          },
          "amount": {
            "type": "number",
            "minimum": 0
          },
          "paymentFrequency": {
            "type": "string",
            "enum": [
              "monthly",
              "quarterly",
              "biannually",
              "annually"
            ]
          },
          "rentStartDate": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "InviteTenantDto": {
        "type": "object",
        "required": [
          "tenants"
        ],
        "properties": {
          "tenants": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TenantInviteDto"
            },
            "minItems": 1
          }
        }
      },
      "UpdateTenantRentDto": {
        "type": "object",
        "properties": {
          "propertyType": {
            "type": "string",
            "enum": [
              "residential",
              "commercial"
            ]
          },
          "amount": {
            "type": "number",
            "minimum": 0
          },
          "paymentFrequency": {
            "type": "string",
            "enum": [
              "monthly",
              "quarterly",
              "biannually",
              "annually"
            ]
          },
          "currentDueDate": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "RecordPaymentDto": {
        "type": "object",
        "required": [
          "tenantRentId",
          "amountPaid"
        ],
        "properties": {
          "tenantRentId": {
            "type": "string",
            "format": "uuid"
          },
          "amountPaid": {
            "type": "number",
            "minimum": 0
          },
          "paymentDate": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "InitDepositDto": {
        "type": "object",
        "required": [
          "amount"
        ],
        "properties": {
          "amount": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 10000000,
            "description": "Amount to pay, in the user's payment currency (GET /payments/currency), at most 2 decimal places. The wallet is in NGN: a payment in another currency is converted at Fincra's rate when the deposit starts, and the response's `walletCredit` is exactly what the wallet will get. The wallet credit must be NGN 100 to NGN 10,000,000; outside that you get 400 with the limit in the user's currency.",
            "example": 50
          }
        }
      },
      "VerifyDepositDto": {
        "type": "object",
        "required": [
          "reference"
        ],
        "properties": {
          "reference": {
            "type": "string",
            "pattern": "^[A-Za-z0-9_-]{1,100}$",
            "example": "DEP_3f1c2b7e-1d2a-4c55-9a0e-2b8f6d1e9c11"
          }
        }
      },
      "WalletDetails": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "balance": {
            "type": "string",
            "example": "25000.00",
            "description": "Decimal as a string; 0 for a wallet created by this request"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "isActive": {
            "type": "boolean"
          },
          "hasPin": {
            "type": "boolean",
            "description": "Whether the user has created a transaction PIN"
          }
        }
      },
      "CreatePinDto": {
        "type": "object",
        "required": [
          "pin",
          "confirmPin"
        ],
        "properties": {
          "pin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4826",
            "description": "4 digits, as a string. Not repeated digits (0000) or a run (1234, 4321)"
          },
          "confirmPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4826",
            "description": "The same PIN again"
          }
        }
      },
      "VerifyPinDto": {
        "type": "object",
        "required": [
          "pin"
        ],
        "properties": {
          "pin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4826",
            "description": "The current PIN"
          }
        }
      },
      "ChangePinDto": {
        "type": "object",
        "required": [
          "currentPin",
          "newPin",
          "confirmPin"
        ],
        "properties": {
          "currentPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4826",
            "description": "The current PIN"
          },
          "newPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "7391",
            "description": "Different from the current PIN. Not repeated digits (0000) or a run (1234, 4321)"
          },
          "confirmPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "7391",
            "description": "The new PIN again"
          }
        }
      },
      "VerifyPinResetCodeDto": {
        "type": "object",
        "required": [
          "code"
        ],
        "properties": {
          "code": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "0482",
            "description": "The code from the email"
          }
        }
      },
      "ResetPinDto": {
        "type": "object",
        "required": [
          "code",
          "newPin",
          "confirmPin"
        ],
        "properties": {
          "code": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "0482",
            "description": "The code from the email, the same one sent to /wallet/pin/reset/verify"
          },
          "newPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "7391",
            "description": "Not repeated digits (0000) or a run (1234, 4321)"
          },
          "confirmPin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "7391",
            "description": "The new PIN again"
          }
        }
      },
      "CreateSubscriptionPlanDto": {
        "type": "object",
        "required": [
          "name",
          "displayName",
          "maxProperties",
          "maxTenants",
          "maxVideos",
          "canCreateRentListings",
          "canCreateLeaseListings",
          "canCreateSaleListings",
          "canCreateShortLetListings",
          "canUsePremiumFeatures",
          "canUseAnalytics",
          "canUsePrioritySupport",
          "monthlyPrice",
          "yearlyPrice"
        ],
        "properties": {
          "name": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "maxProperties": {
            "type": "number",
            "minimum": 0
          },
          "maxTenants": {
            "type": "number",
            "minimum": 0
          },
          "maxVideos": {
            "type": "number",
            "minimum": 0
          },
          "canCreateRentListings": {
            "type": "boolean"
          },
          "canCreateLeaseListings": {
            "type": "boolean"
          },
          "canCreateSaleListings": {
            "type": "boolean"
          },
          "canCreateShortLetListings": {
            "type": "boolean"
          },
          "canUsePremiumFeatures": {
            "type": "boolean"
          },
          "canUseAnalytics": {
            "type": "boolean"
          },
          "canUsePrioritySupport": {
            "type": "boolean"
          },
          "monthlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "yearlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "quarterlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "sortOrder": {
            "type": "number"
          },
          "prices": {
            "type": "object",
            "description": "Prices in currencies other than NGN (NGN uses monthlyPrice/quarterlyPrice/yearlyPrice). Keys are currency codes; each value has at least one of monthly, quarterly, yearly, each above 0 with at most 2 decimals. A user whose currency has no price here pays the USD price, in USD, so always set USD for paid plans.",
            "additionalProperties": {
              "type": "object",
              "additionalProperties": false,
              "properties": {
                "monthly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                },
                "quarterly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                },
                "yearly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                }
              }
            },
            "example": {
              "USD": {
                "monthly": 10,
                "quarterly": 28,
                "yearly": 100
              },
              "KES": {
                "monthly": 1300,
                "yearly": 13000
              },
              "GHS": {
                "monthly": 150
              }
            }
          }
        }
      },
      "UpdateSubscriptionPlanDto": {
        "type": "object",
        "properties": {
          "displayName": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "maxProperties": {
            "type": "number",
            "minimum": 0
          },
          "maxTenants": {
            "type": "number",
            "minimum": 0
          },
          "maxVideos": {
            "type": "number",
            "minimum": 0
          },
          "canCreateRentListings": {
            "type": "boolean"
          },
          "canCreateLeaseListings": {
            "type": "boolean"
          },
          "canCreateSaleListings": {
            "type": "boolean"
          },
          "canCreateShortLetListings": {
            "type": "boolean"
          },
          "canUsePremiumFeatures": {
            "type": "boolean"
          },
          "canUseAnalytics": {
            "type": "boolean"
          },
          "canUsePrioritySupport": {
            "type": "boolean"
          },
          "monthlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "yearlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "quarterlyPrice": {
            "type": "number",
            "minimum": 0,
            "description": "NGN"
          },
          "isActive": {
            "type": "boolean"
          },
          "sortOrder": {
            "type": "number"
          },
          "prices": {
            "type": "object",
            "description": "Prices in currencies other than NGN (NGN uses monthlyPrice/quarterlyPrice/yearlyPrice). Keys are currency codes; each value has at least one of monthly, quarterly, yearly, each above 0 with at most 2 decimals. A user whose currency has no price here pays the USD price, in USD, so always set USD for paid plans. Sending prices replaces all of them: include every currency you want to keep, or send {} to remove them all.",
            "additionalProperties": {
              "type": "object",
              "additionalProperties": false,
              "properties": {
                "monthly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                },
                "quarterly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                },
                "yearly": {
                  "type": "number",
                  "exclusiveMinimum": 0
                }
              }
            },
            "example": {
              "USD": {
                "monthly": 10,
                "quarterly": 28,
                "yearly": 100
              },
              "KES": {
                "monthly": 1300,
                "yearly": 13000
              },
              "GHS": {
                "monthly": 150
              }
            }
          }
        }
      },
      "SubscribeDto": {
        "type": "object",
        "required": [
          "planId"
        ],
        "description": "Pays from the wallet balance. Fails with 400 if the plan has no price for the chosen frequency.",
        "properties": {
          "planId": {
            "type": "string",
            "format": "uuid"
          },
          "frequency": {
            "type": "string",
            "enum": [
              "MONTHLY",
              "QUARTERLY",
              "YEARLY"
            ],
            "default": "MONTHLY"
          },
          "pin": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4826",
            "description": "The user's transaction PIN, as a string. Required for paid plans; not needed for the free plan"
          }
        }
      },
      "InitializeSubscriptionDto": {
        "type": "object",
        "required": [
          "planId",
          "frequency"
        ],
        "description": "Starts a checkout in the user's payment currency (GET /payments/currency): the plan's price in that currency, or its USD price (charged in USD) when it has none. The response gives amount, currency and paymentUrl.",
        "properties": {
          "planId": {
            "type": "string",
            "format": "uuid"
          },
          "frequency": {
            "type": "string",
            "enum": [
              "MONTHLY",
              "QUARTERLY",
              "YEARLY"
            ]
          }
        }
      },
      "AgentActionDto": {
        "type": "object",
        "required": [
          "rejectionReason"
        ],
        "properties": {
          "rejectionReason": {
            "type": "string"
          }
        }
      },
      "UpdateUserStatusDto": {
        "type": "object",
        "required": [
          "status"
        ],
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "active",
              "inactive",
              "disabled",
              "deleted"
            ]
          }
        }
      },
      "CreatePropertyDocumentDto": {
        "type": "object",
        "required": [
          "title",
          "category",
          "fileUrl"
        ],
        "properties": {
          "title": {
            "type": "string",
            "maxLength": 255,
            "example": "Tenancy Agreement - Unit 4B"
          },
          "category": {
            "type": "string",
            "enum": [
              "Legal",
              "Property",
              "Maintenance",
              "Personal",
              "Financial"
            ]
          },
          "relatedToLabel": {
            "type": "string",
            "maxLength": 255
          },
          "fileUrl": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "Your own upload: a URL returned by POST /upload/document (PDF, DOCX, PPTX) or POST /upload (images). Links to files hosted elsewhere or uploaded by someone else are rejected."
          },
          "status": {
            "type": "string",
            "enum": [
              "Active",
              "Expired",
              "Pending",
              "Approved",
              "Issued"
            ],
            "default": "Active"
          }
        }
      },
      "UpdateDocumentStatusDto": {
        "type": "object",
        "required": [
          "status"
        ],
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "Active",
              "Expired",
              "Pending",
              "Approved",
              "Issued"
            ]
          }
        }
      },
      "CreateInspectionDto": {
        "type": "object",
        "required": [
          "type",
          "scheduledDate",
          "scheduledTime"
        ],
        "properties": {
          "unitName": {
            "type": "string",
            "maxLength": 255
          },
          "type": {
            "type": "string",
            "enum": [
              "Virtual",
              "Physical",
              "Hybrid"
            ]
          },
          "scheduledDate": {
            "type": "string",
            "format": "date",
            "example": "2026-11-02",
            "description": "ISO 8601 date"
          },
          "scheduledTime": {
            "type": "string",
            "maxLength": 50,
            "example": "14:30"
          },
          "hostingLink": {
            "type": "string",
            "format": "uri",
            "maxLength": 2048,
            "description": "Meeting link for virtual/hybrid inspections"
          }
        }
      },
      "UpdateInspectionStatusDto": {
        "type": "object",
        "required": [
          "status"
        ],
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "Pending",
              "In Progress",
              "Scheduled",
              "Completed"
            ]
          }
        }
      },
      "CreateMaintenanceRequestDto": {
        "type": "object",
        "required": [
          "title",
          "description"
        ],
        "properties": {
          "title": {
            "type": "string",
            "maxLength": 255
          },
          "description": {
            "type": "string",
            "maxLength": 5000
          },
          "priority": {
            "type": "string",
            "enum": [
              "Low",
              "Medium",
              "High"
            ],
            "default": "Low"
          },
          "imageUrls": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "format": "uri"
            },
            "description": "Images you uploaded through POST /upload. Links to files hosted elsewhere or uploaded by someone else are rejected."
          }
        }
      },
      "AssignMaintenanceDto": {
        "type": "object",
        "properties": {
          "assignedToName": {
            "type": "string",
            "maxLength": 255
          },
          "scheduledDate": {
            "type": "string",
            "format": "date",
            "example": "2026-11-05"
          },
          "serviceCost": {
            "type": "number",
            "minimum": 0
          },
          "serviceType": {
            "type": "string",
            "maxLength": 255
          }
        }
      },
      "UpdateMaintenanceStatusDto": {
        "type": "object",
        "required": [
          "status"
        ],
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "Pending",
              "In Progress",
              "Scheduled",
              "Completed"
            ]
          }
        }
      },
      "SendMessageDto": {
        "type": "object",
        "required": [
          "recipientId",
          "content"
        ],
        "properties": {
          "recipientId": {
            "type": "string",
            "format": "uuid",
            "description": "Must be an active, verified user other than yourself"
          },
          "content": {
            "type": "string",
            "minLength": 1,
            "maxLength": 5000
          },
          "propertyId": {
            "type": "string",
            "format": "uuid"
          }
        }
      },
      "CreateAnnouncementDto": {
        "type": "object",
        "required": [
          "title",
          "content",
          "propertyId"
        ],
        "properties": {
          "title": {
            "type": "string",
            "minLength": 3
          },
          "content": {
            "type": "string",
            "minLength": 10
          },
          "propertyId": {
            "type": "string",
            "format": "uuid"
          },
          "propertyType": {
            "type": "string"
          },
          "url": {
            "type": "string"
          }
        }
      },
      "UpdateAnnouncementDto": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 3
          },
          "content": {
            "type": "string",
            "minLength": 10
          },
          "propertyType": {
            "type": "string"
          },
          "url": {
            "type": "string"
          }
        }
      },
      "CreateTimelinePostDto": {
        "type": "object",
        "required": [
          "title",
          "content"
        ],
        "properties": {
          "title": {
            "type": "string",
            "minLength": 3,
            "example": "New Property Listing Available"
          },
          "content": {
            "type": "string",
            "minLength": 3,
            "example": "We are excited to announce a new luxury duplex..."
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "binary"
            },
            "maxItems": 10,
            "description": "Optional images: PNG, JPEG, WebP or GIF, max 10 files, 5MB each. File content must match its type; metadata (including GPS location) is removed. Counts toward the daily upload quota."
          }
        }
      },
      "CreateTimelineAnnouncementDto": {
        "type": "object",
        "required": [
          "priority",
          "title",
          "content"
        ],
        "properties": {
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ],
            "example": "high"
          },
          "title": {
            "type": "string",
            "minLength": 3,
            "example": "Water Maintenance Scheduled"
          },
          "content": {
            "type": "string",
            "minLength": 3,
            "example": "Please be advised that hot water will be temporarily shut off..."
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "binary"
            },
            "maxItems": 10,
            "description": "Optional images: PNG, JPEG, WebP or GIF, max 10 files, 5MB each. File content must match its type; metadata (including GPS location) is removed. Counts toward the daily upload quota."
          }
        }
      },
      "CreateTimelineEventDto": {
        "type": "object",
        "required": [
          "title",
          "location",
          "maxAttendees",
          "eventDate",
          "eventTime",
          "description"
        ],
        "properties": {
          "title": {
            "type": "string",
            "minLength": 3,
            "example": "Open House Tour"
          },
          "location": {
            "type": "string",
            "minLength": 3,
            "example": "Lekki Phase 1, Lagos"
          },
          "maxAttendees": {
            "type": "integer",
            "minimum": 1,
            "example": 50
          },
          "eventDate": {
            "type": "string",
            "format": "date",
            "example": "2026-03-15"
          },
          "eventTime": {
            "type": "string",
            "example": "14:00"
          },
          "description": {
            "type": "string",
            "minLength": 3,
            "example": "Join us for an exclusive open house tour..."
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "binary"
            },
            "maxItems": 10,
            "description": "Optional images: PNG, JPEG, WebP or GIF, max 10 files, 5MB each. File content must match its type; metadata (including GPS location) is removed. Counts toward the daily upload quota."
          }
        }
      },
      "CreateCommentDto": {
        "type": "object",
        "required": [
          "content"
        ],
        "properties": {
          "content": {
            "type": "string",
            "minLength": 1,
            "example": "Great post! Very informative."
          },
          "parentCommentId": {
            "type": "string",
            "format": "uuid",
            "example": "d290f1ee-6c54-4b01-90e6-d701748f0851",
            "description": "Optional ID of the comment being replied to"
          }
        }
      },
      "TimelineAuthor": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "firstName": {
            "type": "string"
          },
          "lastName": {
            "type": "string"
          },
          "imgUrl": {
            "type": "string",
            "nullable": true
          }
        }
      },
      "TimelinePostResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "title": {
            "type": "string"
          },
          "content": {
            "type": "string"
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "nullable": true
          },
          "createdBy": {
            "$ref": "#/components/schemas/TimelineAuthor"
          },
          "likesCount": {
            "type": "integer"
          },
          "commentsCount": {
            "type": "integer"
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
      },
      "TimelineAnnouncementResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ]
          },
          "title": {
            "type": "string"
          },
          "content": {
            "type": "string"
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "nullable": true
          },
          "createdBy": {
            "$ref": "#/components/schemas/TimelineAuthor"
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
      },
      "TimelineEventResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "title": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "maxAttendees": {
            "type": "integer"
          },
          "eventDate": {
            "type": "string",
            "format": "date"
          },
          "eventTime": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "nullable": true
          },
          "createdBy": {
            "$ref": "#/components/schemas/TimelineAuthor"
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
      },
      "TimelineCommentResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "content": {
            "type": "string"
          },
          "user": {
            "$ref": "#/components/schemas/TimelineAuthor"
          },
          "parentCommentId": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "description": "ID of the parent comment if this is a reply"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "replies": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TimelineCommentResponse"
            },
            "description": "Nested replies to this comment"
          }
        }
      },
      "TimelineLikeResponse": {
        "type": "object",
        "properties": {
          "liked": {
            "type": "boolean"
          },
          "likesCount": {
            "type": "integer"
          }
        }
      },
      "TimelineLikesListResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "statusCode": {
            "type": "integer",
            "example": 200
          },
          "message": {
            "type": "string",
            "example": "Likes retrieved successfully"
          },
          "data": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TimelineAuthor"
            }
          }
        }
      },
      "PaystackBank": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "example": "Access Bank"
          },
          "slug": {
            "type": "string",
            "example": "access-bank"
          },
          "code": {
            "type": "string",
            "example": "044"
          },
          "longcode": {
            "type": "string",
            "example": "044150149"
          },
          "gateway": {
            "type": "string",
            "nullable": true
          },
          "pay_with_bank": {
            "type": "boolean"
          },
          "active": {
            "type": "boolean"
          },
          "is_deleted": {
            "type": "boolean"
          },
          "country": {
            "type": "string",
            "example": "Nigeria"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "type": {
            "type": "string",
            "example": "nuban"
          },
          "id": {
            "type": "integer"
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
      },
      "PaystackBankListResponse": {
        "type": "object",
        "properties": {
          "status": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string",
            "example": "Banks retrieved"
          },
          "data": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/PaystackBank"
            }
          }
        }
      },
      "PaystackResolveAccountResponse": {
        "type": "object",
        "properties": {
          "status": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string",
            "example": "Account details resolved"
          },
          "data": {
            "type": "object",
            "properties": {
              "account_number": {
                "type": "string",
                "example": "0123456789"
              },
              "account_name": {
                "type": "string",
                "example": "JOHN DOE"
              },
              "bank_id": {
                "type": "integer"
              }
            }
          }
        }
      },
      "SubmitContactMessageDto": {
        "type": "object",
        "required": [
          "fullName",
          "email",
          "subject",
          "message",
          "source"
        ],
        "properties": {
          "fullName": {
            "type": "string",
            "example": "John Doe"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "johndoe@example.com"
          },
          "subject": {
            "type": "string",
            "example": "Payment Issue"
          },
          "message": {
            "type": "string",
            "minLength": 10,
            "example": "I am having an issue processing my payment..."
          },
          "source": {
            "type": "string",
            "maxLength": 100,
            "example": "landing-page"
          }
        }
      },
      "UpdateAgentProfileSettingsDto": {
        "type": "object",
        "properties": {
          "firstName": {
            "type": "string",
            "minLength": 2,
            "example": "John"
          },
          "lastName": {
            "type": "string",
            "minLength": 2,
            "example": "Doe"
          },
          "phoneNumber": {
            "type": "string",
            "example": "+2348012345678"
          },
          "imgUrl": {
            "type": "string",
            "example": "https://example.com/avatar.jpg"
          }
        }
      },
      "UpdateAgentBusinessSettingsDto": {
        "type": "object",
        "properties": {
          "agencyCompanyName": {
            "type": "string",
            "minLength": 2,
            "example": "Homes & Co Realty"
          },
          "position": {
            "type": "string",
            "enum": [
              "independent_realtor",
              "sales_agent",
              "developer",
              "broker"
            ]
          },
          "yearsOfExperience": {
            "type": "number",
            "minimum": 0,
            "maximum": 50,
            "example": 5
          },
          "areaOfOperation": {
            "type": "string",
            "minLength": 2,
            "example": "Lagos, Nigeria"
          },
          "registrationLicenseNumber": {
            "type": "string",
            "example": "LIC-2025-001"
          },
          "bio": {
            "type": "string",
            "example": "Experienced real estate professional with 5+ years in the Nigerian market."
          },
          "website": {
            "type": "string",
            "format": "url",
            "example": "https://homesandco.ng"
          },
          "linkedinProfile": {
            "type": "string",
            "format": "url",
            "example": "https://linkedin.com/in/johndoe"
          }
        }
      },
      "UpdateNotificationSettingsDto": {
        "type": "object",
        "properties": {
          "autoPaymentReminder": {
            "type": "boolean",
            "example": true
          },
          "emailNewMaintenanceRequests": {
            "type": "boolean",
            "example": true
          },
          "emailPaymentNotifications": {
            "type": "boolean",
            "example": true
          },
          "emailRentExpiryAlerts": {
            "type": "boolean",
            "example": false
          },
          "emailInspectionReminders": {
            "type": "boolean",
            "example": true
          },
          "smsEmergencyMaintenance": {
            "type": "boolean",
            "example": false
          }
        }
      },
      "DeleteAccountDto": {
        "type": "object",
        "required": [
          "password"
        ],
        "properties": {
          "password": {
            "type": "string",
            "description": "Current account password for confirmation",
            "example": "MyP@ssw0rd!"
          }
        }
      },
      "AgentSettingsOverviewResponse": {
        "type": "object",
        "properties": {
          "profile": {
            "type": "object",
            "properties": {
              "firstName": {
                "type": "string"
              },
              "lastName": {
                "type": "string"
              },
              "email": {
                "type": "string",
                "format": "email"
              },
              "phoneNumber": {
                "type": "string"
              },
              "imgUrl": {
                "type": "string",
                "nullable": true
              }
            }
          },
          "agentProfile": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "agencyCompanyName": {
                "type": "string"
              },
              "position": {
                "type": "string"
              },
              "yearsOfExperience": {
                "type": "number"
              },
              "areaOfOperation": {
                "type": "string"
              },
              "registrationLicenseNumber": {
                "type": "string",
                "nullable": true
              },
              "bio": {
                "type": "string",
                "nullable": true
              },
              "website": {
                "type": "string",
                "nullable": true
              },
              "linkedinProfile": {
                "type": "string",
                "nullable": true
              },
              "status": {
                "type": "string"
              },
              "isVerified": {
                "type": "boolean"
              }
            }
          },
          "notifications": {
            "type": "object",
            "properties": {
              "autoPaymentReminder": {
                "type": "boolean"
              },
              "emailNewMaintenanceRequests": {
                "type": "boolean"
              },
              "emailPaymentNotifications": {
                "type": "boolean"
              },
              "emailRentExpiryAlerts": {
                "type": "boolean"
              },
              "emailInspectionReminders": {
                "type": "boolean"
              },
              "smsEmergencyMaintenance": {
                "type": "boolean"
              }
            }
          },
          "subscription": {
            "type": "object",
            "nullable": true,
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "plan": {
                "type": "string"
              },
              "displayName": {
                "type": "string"
              },
              "startDate": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              },
              "endDate": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              },
              "isActive": {
                "type": "boolean"
              },
              "isCancelled": {
                "type": "boolean"
              }
            }
          },
          "documents": {
            "type": "object",
            "nullable": true,
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "governmentId": {
                "type": "array",
                "items": {
                  "type": "string"
                }
              },
              "businessCertificate": {
                "type": "array",
                "items": {
                  "type": "string"
                }
              },
              "proofOfAddress": {
                "type": "array",
                "items": {
                  "type": "string"
                }
              },
              "status": {
                "type": "string"
              }
            }
          }
        }
      },
      "CreateSupportTicketDto": {
        "type": "object",
        "title": "Property Listing & Management",
        "description": "A Property Listing & Management ticket. `service` may be left out: property is the default.",
        "required": [
          "agentId",
          "subject",
          "description"
        ],
        "additionalProperties": false,
        "properties": {
          "service": {
            "type": "string",
            "enum": [
              "property"
            ],
            "default": "property"
          },
          "agentId": {
            "type": "string",
            "format": "uuid",
            "example": "123e4567-e89b-12d3-a456-426614174000"
          },
          "subject": {
            "type": "string",
            "minLength": 3,
            "maxLength": 200,
            "example": "Cannot access my property dashboard"
          },
          "description": {
            "type": "string",
            "minLength": 10,
            "maxLength": 5000,
            "example": "I have been trying to access my property dashboard since morning but keep getting a 403 error..."
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ],
            "default": "medium",
            "example": "medium"
          },
          "category": {
            "type": "string",
            "enum": [
              "billing",
              "technical",
              "account",
              "property",
              "general"
            ],
            "default": "general",
            "example": "technical"
          }
        }
      },
      "CreateHospitalityTicketDto": {
        "type": "object",
        "title": "Hospitality & Tour",
        "description": "A Hospitality & Tour ticket: title, priority, message and attachments. `agentId` and `category` are refused.",
        "required": [
          "service",
          "subject",
          "priority",
          "description"
        ],
        "additionalProperties": false,
        "properties": {
          "service": {
            "type": "string",
            "enum": [
              "hospitality"
            ]
          },
          "subject": {
            "type": "string",
            "minLength": 5,
            "maxLength": 150,
            "description": "Ticket Title",
            "example": "Unable to make payment for an event"
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ],
            "example": "high"
          },
          "description": {
            "type": "string",
            "minLength": 10,
            "maxLength": 3000,
            "description": "Message",
            "example": "My card was debited but the booking did not go through."
          },
          "attachments": {
            "type": "array",
            "maxItems": 5,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Your own uploads: URLs returned by POST /upload (PNG, JPG) or POST /upload/document (PDF, DOCX). Each must be 2MB or smaller.",
            "example": [
              "https://res.cloudinary.com/\u003Ccloud\u003E/image/upload/v1700000000/kadamora/images/receipt.png"
            ]
          }
        }
      },
      "SupportTicketSummary": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "ticketNumber": {
            "type": "string",
            "example": "TKT-000002"
          },
          "service": {
            "type": "string",
            "enum": [
              "property",
              "hospitality",
              "facility"
            ]
          },
          "subject": {
            "type": "string",
            "description": "Title",
            "example": "Unable to make payment for an event"
          },
          "description": {
            "type": "string",
            "description": "Message",
            "example": "My card was debited but the booking did not go through."
          },
          "status": {
            "type": "string",
            "enum": [
              "open",
              "in_progress",
              "closed"
            ]
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ]
          },
          "category": {
            "type": "string",
            "nullable": true,
            "enum": [
              "billing",
              "technical",
              "account",
              "property",
              "general"
            ],
            "description": "Property tickets only; null for other services"
          },
          "attachments": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "hasNewReply": {
            "type": "boolean",
            "description": "Support replied since the user last opened the ticket"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time"
          },
          "closedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          }
        }
      },
      "AdminSupportTicket": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "ticketNumber": {
            "type": "string",
            "example": "TKT-000002"
          },
          "service": {
            "type": "string",
            "enum": [
              "property",
              "hospitality",
              "facility"
            ]
          },
          "subject": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "open",
              "in_progress",
              "closed"
            ]
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ]
          },
          "category": {
            "type": "string",
            "nullable": true,
            "description": "Property tickets only"
          },
          "attachments": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "hasNewMessage": {
            "type": "boolean",
            "description": "The user wrote since an admin last opened the ticket"
          },
          "lastUserMessageAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "lastAdminReplyAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "user": {
            "type": "object",
            "nullable": true,
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "firstName": {
                "type": "string"
              },
              "lastName": {
                "type": "string"
              },
              "imgUrl": {
                "type": "string",
                "nullable": true
              },
              "email": {
                "type": "string"
              }
            }
          },
          "agent": {
            "type": "object",
            "nullable": true,
            "description": "Property tickets only",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "agencyCompanyName": {
                "type": "string"
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time"
          },
          "closedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "closedBy": {
            "type": "object",
            "nullable": true,
            "description": "In the details only",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "firstName": {
                "type": "string"
              },
              "lastName": {
                "type": "string"
              }
            }
          }
        }
      },
      "AdminTicketStats": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "example": 6
          },
          "open": {
            "type": "integer",
            "example": 2
          },
          "inProgress": {
            "type": "integer",
            "example": 1
          },
          "closed": {
            "type": "integer",
            "example": 3
          },
          "byService": {
            "type": "object",
            "description": "The same counts per service",
            "additionalProperties": {
              "$ref": "#/components/schemas/TicketStatsResponse"
            },
            "example": {
              "property": {
                "total": 4,
                "open": 1,
                "inProgress": 1,
                "closed": 2
              },
              "hospitality": {
                "total": 2,
                "open": 1,
                "inProgress": 0,
                "closed": 1
              },
              "facility": {
                "total": 0,
                "open": 0,
                "inProgress": 0,
                "closed": 0
              }
            }
          }
        }
      },
      "AdminUpdateTicketDto": {
        "type": "object",
        "description": "At least one of the two",
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "open",
              "in_progress",
              "closed"
            ]
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ]
          }
        }
      },
      "SendTicketMessageDto": {
        "type": "object",
        "required": [
          "content"
        ],
        "properties": {
          "content": {
            "type": "string",
            "minLength": 1,
            "example": "I have attached a screenshot of the error I am seeing."
          },
          "attachments": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Your own uploads: URLs returned by POST /upload (images) or POST /upload/document (PDF, DOCX, PPTX). Links to files hosted elsewhere or uploaded by someone else are rejected. On Hospitality & Tour tickets: PDF, DOCX, PNG or JPG only, 2MB or smaller each.",
            "example": [
              "https://storage.example.com/screenshot1.png"
            ]
          }
        }
      },
      "TicketStatsResponse": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "example": 12
          },
          "open": {
            "type": "integer",
            "example": 3
          },
          "inProgress": {
            "type": "integer",
            "example": 5
          },
          "closed": {
            "type": "integer",
            "example": 4
          }
        }
      },
      "TicketMessageResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "content": {
            "type": "string"
          },
          "attachments": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "isAdminReply": {
            "type": "boolean"
          },
          "sender": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "firstName": {
                "type": "string"
              },
              "lastName": {
                "type": "string"
              },
              "imgUrl": {
                "type": "string",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "TicketDetailResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "ticketNumber": {
            "type": "string",
            "example": "TKT-000001"
          },
          "service": {
            "type": "string",
            "enum": [
              "property",
              "hospitality",
              "facility"
            ]
          },
          "attachments": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "hasNewReply": {
            "type": "boolean",
            "example": false,
            "description": "Always false here: opening the ticket marks it read"
          },
          "subject": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "open",
              "in_progress",
              "closed"
            ]
          },
          "priority": {
            "type": "string",
            "enum": [
              "low",
              "medium",
              "high",
              "urgent"
            ]
          },
          "category": {
            "type": "string",
            "nullable": true,
            "description": "Property tickets only",
            "enum": [
              "billing",
              "technical",
              "account",
              "property",
              "general"
            ]
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "closedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "closedBy": {
            "type": "object",
            "nullable": true,
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "firstName": {
                "type": "string"
              },
              "lastName": {
                "type": "string"
              }
            }
          },
          "conversation": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TicketMessageResponse"
            }
          }
        }
      },
      "OnboardServiceProviderDto": {
        "type": "object",
        "required": [
          "businessName",
          "yearsOfExperience"
        ],
        "properties": {
          "businessName": {
            "type": "string",
            "example": "Sparkle Cleaning Services"
          },
          "yearsOfExperience": {
            "type": "number",
            "minimum": 0,
            "example": 4
          },
          "bio": {
            "type": "string"
          },
          "countryId": {
            "type": "string",
            "format": "uuid"
          },
          "stateId": {
            "type": "string",
            "format": "uuid"
          },
          "address": {
            "type": "string"
          },
          "website": {
            "type": "string",
            "example": "https://sparkle.ng"
          }
        }
      },
      "CreateServiceListingDto": {
        "type": "object",
        "required": [
          "title",
          "description",
          "category"
        ],
        "properties": {
          "title": {
            "type": "string",
            "example": "Deep home cleaning"
          },
          "description": {
            "type": "string"
          },
          "category": {
            "type": "string",
            "enum": [
              "PLUMBING",
              "ELECTRICAL",
              "CLEANING",
              "MOVING",
              "CARPENTRY",
              "MASONRY",
              "PAINTING",
              "INTERIOR_DESIGN",
              "GARDENING",
              "SECURITY",
              "PACKING"
            ]
          },
          "priceRange": {
            "type": "string",
            "example": "₦20,000 - ₦50,000"
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "uri"
            },
            "description": "URLs returned by POST /upload"
          }
        }
      },
      "UpdateServiceListingDto": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "category": {
            "type": "string",
            "enum": [
              "PLUMBING",
              "ELECTRICAL",
              "CLEANING",
              "MOVING",
              "CARPENTRY",
              "MASONRY",
              "PAINTING",
              "INTERIOR_DESIGN",
              "GARDENING",
              "SECURITY",
              "PACKING"
            ]
          },
          "priceRange": {
            "type": "string"
          },
          "images": {
            "type": "array",
            "items": {
              "type": "string",
              "format": "uri"
            }
          }
        }
      },
      "UpdateGeneralNotificationSettingsDto": {
        "type": "object",
        "properties": {
          "notifyIncomingRequests": {
            "type": "boolean",
            "example": true,
            "description": "Receive notifications for incoming requests"
          },
          "notifyDeclinedRequests": {
            "type": "boolean",
            "example": true,
            "description": "Receive notifications for declined requests"
          },
          "notifyMessages": {
            "type": "boolean",
            "example": true,
            "description": "Receive notifications for new messages"
          }
        }
      },
      "TicketTierDto": {
        "type": "object",
        "required": [
          "name",
          "price",
          "availableQuantity"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 60,
            "description": "Must contain letters; must differ from the listing's other tier names (case-insensitive)",
            "example": "VVIP"
          },
          "price": {
            "type": "number",
            "minimum": 0,
            "maximum": 9999999999.99,
            "multipleOf": 0.01,
            "description": "Naira, at most 2 decimal places; 0 for a free tier",
            "example": 340000
          },
          "availableQuantity": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000000,
            "example": 50
          },
          "description": {
            "type": "string",
            "nullable": true,
            "maxLength": 500,
            "example": "Exclusive access, premium seating, and meet-and-greet opportunities."
          }
        }
      },
      "TicketTier": {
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
      },
      "CreateParkListingDto": {
        "type": "object",
        "description": "Plain text only: HTML tags are rejected. Strings are trimmed; single-line fields have inner whitespace collapsed. For optional fields, null or an empty string means not provided. Unknown fields are rejected.",
        "required": [
          "name",
          "category",
          "description",
          "stateId",
          "city",
          "address",
          "latitude",
          "longitude",
          "phoneNumber",
          "coverPhotoUrl",
          "galleryPhotoUrls"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "description": "Must contain letters. Must be unique among the business's Cities & Destinations listings (case-insensitive), otherwise 409.",
            "example": "Yankari Game Reserve"
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/parks/sub-categories",
            "example": "national_park"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000,
            "description": "Must contain letters. Line breaks are kept.",
            "example": "A historic granite outcrop overlooking Abeokuta."
          },
          "tags": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 30
            },
            "description": "Duplicates are removed (case-insensitive)",
            "example": [
              "history",
              "hiking"
            ]
          },
          "postOnTimeline": {
            "type": "boolean",
            "nullable": true,
            "default": false
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state, from GET /locations/countries/{countryId}/states"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Abeokuta"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "description": "Must contain letters",
            "example": "Ikija, Abeokuta"
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14,
            "description": "Map pin; must be in Nigeria",
            "example": 7.1608
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15,
            "description": "Map pin; must be in Nigeria",
            "example": 3.3483
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number. Accepts 08031234567, 0803 123 4567, 2348031234567 or +2348031234567; stored and returned as +2348031234567.",
            "example": "08031234567"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "maxLength": 254,
            "description": "A real address: domain with a TLD, no display name or IP host. The domain must exist and accept mail (checked in DNS). Stored in lowercase.",
            "example": "info@olumorock.ng"
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to a Facebook page or profile (facebook.com/\u003Cname\u003E, profile.php?id=\u003Cid\u003E or people/\u003Cname\u003E/\u003Cid\u003E). Posts, groups, share and search links are rejected. https:// may be omitted; returned as https://www.facebook.com/\u003Cname\u003E.",
            "example": "https://www.facebook.com/olumorock"
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an Instagram profile (instagram.com/\u003Chandle\u003E). Posts, reels and other pages are rejected; tracking parameters are dropped. Returned as https://www.instagram.com/\u003Chandle\u003E.",
            "example": "https://instagram.com/olumorock"
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an X (Twitter) profile on x.com or twitter.com (handle up to 15 letters, digits or _). Posts and other pages are rejected. Returned as https://x.com/\u003Chandle\u003E.",
            "example": "https://x.com/olumorock"
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50
            },
            "description": "Preset chips or custom names. Duplicates are removed (case-insensitive).",
            "example": [
              "Beach",
              "Parking Space"
            ]
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "PNG or JPG URL returned by POST /upload or listed by GET /upload/mine. Must be your own upload, at most 5MB, landscape (wider than tall) and at least 800 pixels wide and 400 pixels tall; any larger size is fine."
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "PNG or JPG URLs returned by POST /upload or listed by GET /upload/mine, in display order. Each must be your own upload, at most 5MB, any shape, with each side at least 400 pixels; any larger size is fine. Must not include the cover photo."
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "MP4, MOV or WebM URL returned by POST /upload/video or listed by GET /upload/mine. Must be your own upload with a playable video track, 5 seconds to 5 minutes long, at least 480p, at most 50MB."
          },
          "ticketTiers": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/TicketTierDto"
            },
            "description": "Ticket tiers in display order. Leave out (or send []) for a park with free entry."
          }
        }
      },
      "ParkListingResponse": {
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
      },
      "ParkListingSummary": {
        "type": "object",
        "description": "A listing card on the Parks & Nature page",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Idanre Hill"
          },
          "hospitalityCategory": {
            "$ref": "#/components/schemas/HospitalityCategory"
          },
          "category": {
            "type": "string",
            "example": "national_park"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "published"
            ]
          },
          "description": {
            "type": "string"
          },
          "city": {
            "type": "string",
            "nullable": true,
            "example": "Idanre"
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
          "coverPhotoUrl": {
            "type": "string",
            "nullable": true
          },
          "rating": {
            "$ref": "#/components/schemas/RatingSummary"
          },
          "isFavorite": {
            "type": "boolean",
            "description": "Browse pages (/hospitality/explore/...) only: the caller has favourited it. Not on My Listings."
          },
          "ticketTierCount": {
            "type": "integer",
            "example": 5
          },
          "lowestTicketPrice": {
            "type": "string",
            "nullable": true,
            "description": "Cheapest ticket tier, decimal string; null when the park has no tiers (free entry)",
            "example": "1000.00"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "UpdateTicketTierDto": {
        "allOf": [
          {
            "$ref": "#/components/schemas/TicketTierDto"
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "description": "Id of one of this park's current tiers to change it; leave out to add a new tier"
              }
            }
          }
        ]
      },
      "UpdateParkListingDto": {
        "type": "object",
        "description": "Partial update with the same rules as CreateDestinationListingDto. Leave a field out to keep it. Fields marked nullable can be cleared with null or an empty string; the others can be changed but not cleared. At least one field is required. Unknown fields are rejected.",
        "minProperties": 1,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/parks/sub-categories",
            "example": "national_park"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000
          },
          "tags": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "maxLength": 30
            },
            "description": "Replaces all tags; [] removes them"
          },
          "postOnTimeline": {
            "type": "boolean"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number; stored as +234..."
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "amenities": {
            "type": "array",
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Replaces all amenities; [] removes them"
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "Replaces the cover photo; your own upload, at most 5MB, landscape, at least 800x400. Photos already on the listing can be sent back unchanged without being re-checked against these sizes"
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Replaces the whole gallery; your own uploads, must not include the cover photo"
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Replaces the video; null removes it"
          },
          "ticketTiers": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/UpdateTicketTierDto"
            },
            "description": "The complete list of tiers after the update, in display order: tiers with an id are changed, tiers without one are added, current tiers left out are removed. [] removes every tier. Leave out to keep the tiers as they are."
          }
        },
        "example": {
          "name": "The Ojaja Park",
          "ticketTiers": [
            {
              "id": "8d1f3c52-6b0e-4c1a-9a51-2f7c9e4b1a20",
              "name": "Entry fee",
              "price": 1000,
              "availableQuantity": 1000,
              "description": "Entry to main venue\nAll age group"
            },
            {
              "name": "Bouncing Castle",
              "price": 1000,
              "availableQuantity": 100,
              "description": "30 Mins per cycle\n7 years below"
            }
          ]
        }
      },
      "EventScheduleItemDto": {
        "type": "object",
        "required": [
          "date",
          "time",
          "title",
          "stateId",
          "city"
        ],
        "properties": {
          "date": {
            "type": "string",
            "format": "date",
            "description": "YYYY-MM-DD; not in the past, within 3 years",
            "example": "2026-12-12"
          },
          "time": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "24-hour HH:MM; 9:30 is stored as 09:30",
            "example": "10:00"
          },
          "title": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Opening Ceremony"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "example": "Abeokuta"
          },
          "description": {
            "type": "string",
            "nullable": true,
            "maxLength": 500,
            "example": "Traditional prayers and welcome address"
          }
        }
      },
      "EventScheduleItem": {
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
      },
      "CreateEventListingDto": {
        "type": "object",
        "description": "Plain text only: HTML tags are rejected. Strings are trimmed; single-line fields have inner whitespace collapsed. For optional fields, null or an empty string means not provided. Unknown fields are rejected.",
        "required": [
          "name",
          "description",
          "stateId",
          "city",
          "address",
          "latitude",
          "longitude",
          "phoneNumber",
          "coverPhotoUrl",
          "galleryPhotoUrls",
          "eventType",
          "startDate",
          "startTime"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "description": "Must contain letters. Must be unique among the business's Cities & Destinations listings (case-insensitive), otherwise 409.",
            "example": "Ojude Oba Festival"
          },
          "eventType": {
            "type": "string",
            "format": "uuid",
            "description": "The `id` of one of the sub-categories from GET /hospitality/listings/events/sub-categories. An id that doesn't exist, or belongs to another category, is rejected (400).",
            "example": "622e4b7e-61a5-436b-9477-43c5e0e58e84"
          },
          "category": {
            "type": "string",
            "deprecated": true,
            "description": "Not needed: it is set from `eventType`. If sent, it must be the slug of that sub-category (400 otherwise)."
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000,
            "description": "Must contain letters. Line breaks are kept.",
            "example": "A historic granite outcrop overlooking Abeokuta."
          },
          "tags": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 30
            },
            "description": "Duplicates are removed (case-insensitive)",
            "example": [
              "history",
              "hiking"
            ]
          },
          "postOnTimeline": {
            "type": "boolean",
            "nullable": true,
            "default": false
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state, from GET /locations/countries/{countryId}/states"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Abeokuta"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "description": "Must contain letters",
            "example": "Ikija, Abeokuta"
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14,
            "description": "Map pin; must be in Nigeria",
            "example": 7.1608
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15,
            "description": "Map pin; must be in Nigeria",
            "example": 3.3483
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number. Accepts 08031234567, 0803 123 4567, 2348031234567 or +2348031234567; stored and returned as +2348031234567.",
            "example": "08031234567"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "maxLength": 254,
            "description": "A real address: domain with a TLD, no display name or IP host. The domain must exist and accept mail (checked in DNS). Stored in lowercase.",
            "example": "info@olumorock.ng"
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to a Facebook page or profile (facebook.com/\u003Cname\u003E, profile.php?id=\u003Cid\u003E or people/\u003Cname\u003E/\u003Cid\u003E). Posts, groups, share and search links are rejected. https:// may be omitted; returned as https://www.facebook.com/\u003Cname\u003E.",
            "example": "https://www.facebook.com/olumorock"
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an Instagram profile (instagram.com/\u003Chandle\u003E). Posts, reels and other pages are rejected; tracking parameters are dropped. Returned as https://www.instagram.com/\u003Chandle\u003E.",
            "example": "https://instagram.com/olumorock"
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an X (Twitter) profile on x.com or twitter.com (handle up to 15 letters, digits or _). Posts and other pages are rejected. Returned as https://x.com/\u003Chandle\u003E.",
            "example": "https://x.com/olumorock"
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50
            },
            "description": "Preset chips or custom names. Duplicates are removed (case-insensitive).",
            "example": [
              "Beach",
              "Parking Space"
            ]
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "PNG or JPG URL returned by POST /upload or listed by GET /upload/mine. Must be your own upload, at most 5MB, landscape (wider than tall) and at least 800 pixels wide and 400 pixels tall; any larger size is fine."
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "PNG or JPG URLs returned by POST /upload or listed by GET /upload/mine, in display order. Each must be your own upload, at most 5MB, any shape, with each side at least 400 pixels; any larger size is fine. Must not include the cover photo."
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "MP4, MOV or WebM URL returned by POST /upload/video or listed by GET /upload/mine. Must be your own upload with a playable video track, 5 seconds to 5 minutes long, at least 480p, at most 50MB."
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
            "description": "First day (YYYY-MM-DD, Nigeria time); within 3 years",
            "example": "2026-12-19"
          },
          "startTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Start time on startDate, 24-hour HH:MM (9:30 is stored as 09:30)",
            "example": "20:00"
          },
          "endDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "Last day; not before startDate. Leave out for an event that ends on its start day or has no set end.",
            "example": "2026-12-20"
          },
          "endTime": {
            "type": "string",
            "nullable": true,
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "End time on endDate (or on startDate when there is no endDate). Leave out when the end time isn't fixed.",
            "example": "05:00"
          },
          "scheduleItems": {
            "type": "array",
            "nullable": true,
            "maxItems": 50,
            "items": {
              "$ref": "#/components/schemas/EventScheduleItemDto"
            },
            "description": "The programme (optional). Every activity must fall between the event's start and end; the same activity can't be repeated at the same date and time."
          },
          "ticketTiers": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/TicketTierDto"
            },
            "description": "Ticket tiers in display order. Leave out (or send []) for a free event."
          }
        }
      },
      "UpdateEventListingDto": {
        "type": "object",
        "description": "Partial update with the same rules as CreateDestinationListingDto. Leave a field out to keep it. Fields marked nullable can be cleared with null or an empty string; the others can be changed but not cleared. At least one field is required. Unknown fields are rejected.",
        "minProperties": 1,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150
          },
          "category": {
            "type": "string",
            "deprecated": true,
            "description": "Not needed: it is set from `eventType`. If sent, it must be the slug of that sub-category (400 otherwise)."
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000
          },
          "tags": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "maxLength": 30
            },
            "description": "Replaces all tags; [] removes them"
          },
          "postOnTimeline": {
            "type": "boolean"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number; stored as +234..."
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "amenities": {
            "type": "array",
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Replaces all amenities; [] removes them"
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "Replaces the cover photo; your own upload, at most 5MB, landscape, at least 800x400. Photos already on the listing can be sent back unchanged without being re-checked against these sizes"
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Replaces the whole gallery; your own uploads, must not include the cover photo"
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Replaces the video; null removes it"
          },
          "eventType": {
            "type": "string",
            "format": "uuid",
            "description": "The `id` of one of the sub-categories from GET /hospitality/listings/events/sub-categories. An id that doesn't exist, or belongs to another category, is rejected (400).",
            "example": "622e4b7e-61a5-436b-9477-43c5e0e58e84"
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
            "description": "Can be changed but not cleared. First day (YYYY-MM-DD, Nigeria time); within 3 years",
            "example": "2026-12-19"
          },
          "startTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Can be changed but not cleared. Start time on startDate, 24-hour HH:MM (9:30 is stored as 09:30)",
            "example": "20:00"
          },
          "endDate": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "null or \"\" removes it. Last day; not before startDate. Leave out for an event that ends on its start day or has no set end.",
            "example": "2026-12-20"
          },
          "endTime": {
            "type": "string",
            "nullable": true,
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "null or \"\" removes it. End time on endDate (or on startDate when there is no endDate). Leave out when the end time isn't fixed.",
            "example": "05:00"
          },
          "scheduleItems": {
            "type": "array",
            "maxItems": 50,
            "items": {
              "$ref": "#/components/schemas/EventScheduleItemDto"
            },
            "description": "Replaces the whole schedule; [] removes every activity. Leave out to keep it. Changing the dates re-checks the current schedule."
          },
          "ticketTiers": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/UpdateTicketTierDto"
            },
            "description": "The complete list of tiers after the update, in display order: tiers with an id are changed, tiers without one are added, current tiers left out are removed. [] removes every tier. Leave out to keep the tiers as they are."
          }
        }
      },
      "EventListingResponse": {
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
      },
      "EventListingSummary": {
        "type": "object",
        "description": "A listing card on the Events & Festivals page",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Idanre Hill"
          },
          "hospitalityCategory": {
            "$ref": "#/components/schemas/HospitalityCategory"
          },
          "category": {
            "type": "string",
            "example": "cultural_traditional"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "published"
            ]
          },
          "description": {
            "type": "string"
          },
          "city": {
            "type": "string",
            "nullable": true,
            "example": "Idanre"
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
          "coverPhotoUrl": {
            "type": "string",
            "nullable": true
          },
          "rating": {
            "$ref": "#/components/schemas/RatingSummary"
          },
          "isFavorite": {
            "type": "boolean",
            "description": "Browse pages (/hospitality/explore/...) only: the caller has favourited it. Not on My Listings."
          },
          "ticketTierCount": {
            "type": "integer",
            "example": 5
          },
          "lowestTicketPrice": {
            "type": "string",
            "nullable": true,
            "description": "Cheapest ticket tier, decimal string; null when the event has no tiers (free)",
            "example": "1000.00"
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
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "HotelRoomDto": {
        "type": "object",
        "required": [
          "name",
          "pricePerNight"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 60,
            "description": "Must contain letters; unique within the hotel (case-insensitive)",
            "example": "Executive Room"
          },
          "pricePerNight": {
            "type": "number",
            "minimum": 1,
            "maximum": 9999999999.99,
            "multipleOf": 0.01,
            "description": "Naira, at most 2 decimal places",
            "example": 340000
          },
          "description": {
            "type": "string",
            "nullable": true,
            "maxLength": 1000,
            "example": "King-size bed, city view and a private balcony."
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Preset chips or custom names; duplicates removed (case-insensitive)",
            "example": [
              "Gym",
              "SPA",
              "Parking Space"
            ]
          },
          "maxGuests": {
            "type": "integer",
            "nullable": true,
            "minimum": 1,
            "maximum": 50,
            "description": "Guests the room sleeps",
            "example": 3
          },
          "roomCount": {
            "type": "integer",
            "nullable": true,
            "minimum": 1,
            "maximum": 10000,
            "description": "How many rooms of this type the hotel has",
            "example": 12
          }
        }
      },
      "UpdateHotelRoomDto": {
        "allOf": [
          {
            "$ref": "#/components/schemas/HotelRoomDto"
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid",
                "description": "Id of one of this hotel's current room types to change it; leave out to add a new one"
              }
            }
          }
        ]
      },
      "HotelRoom": {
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
      },
      "CreateHotelListingDto": {
        "type": "object",
        "description": "Plain text only: HTML tags are rejected. Strings are trimmed; single-line fields have inner whitespace collapsed. For optional fields, null or an empty string means not provided. Unknown fields are rejected.",
        "required": [
          "name",
          "category",
          "description",
          "stateId",
          "city",
          "address",
          "latitude",
          "longitude",
          "phoneNumber",
          "coverPhotoUrl",
          "galleryPhotoUrls",
          "checkInTime",
          "checkOutTime",
          "cancellationPolicy"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "description": "Must contain letters. Must be unique among the business's Cities & Destinations listings (case-insensitive), otherwise 409.",
            "example": "Eko Hotels & Suites"
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/hotels/sub-categories",
            "example": "luxury_hotel"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000,
            "description": "Must contain letters. Line breaks are kept.",
            "example": "A historic granite outcrop overlooking Abeokuta."
          },
          "tags": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 30
            },
            "description": "Duplicates are removed (case-insensitive)",
            "example": [
              "history",
              "hiking"
            ]
          },
          "postOnTimeline": {
            "type": "boolean",
            "nullable": true,
            "default": false
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state, from GET /locations/countries/{countryId}/states"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Abeokuta"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "description": "Must contain letters",
            "example": "Ikija, Abeokuta"
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14,
            "description": "Map pin; must be in Nigeria",
            "example": 7.1608
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15,
            "description": "Map pin; must be in Nigeria",
            "example": 3.3483
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number. Accepts 08031234567, 0803 123 4567, 2348031234567 or +2348031234567; stored and returned as +2348031234567.",
            "example": "08031234567"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "maxLength": 254,
            "description": "A real address: domain with a TLD, no display name or IP host. The domain must exist and accept mail (checked in DNS). Stored in lowercase.",
            "example": "info@olumorock.ng"
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to a Facebook page or profile (facebook.com/\u003Cname\u003E, profile.php?id=\u003Cid\u003E or people/\u003Cname\u003E/\u003Cid\u003E). Posts, groups, share and search links are rejected. https:// may be omitted; returned as https://www.facebook.com/\u003Cname\u003E.",
            "example": "https://www.facebook.com/olumorock"
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an Instagram profile (instagram.com/\u003Chandle\u003E). Posts, reels and other pages are rejected; tracking parameters are dropped. Returned as https://www.instagram.com/\u003Chandle\u003E.",
            "example": "https://instagram.com/olumorock"
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an X (Twitter) profile on x.com or twitter.com (handle up to 15 letters, digits or _). Posts and other pages are rejected. Returned as https://x.com/\u003Chandle\u003E.",
            "example": "https://x.com/olumorock"
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50
            },
            "description": "Preset chips or custom names. Duplicates are removed (case-insensitive).",
            "example": [
              "Beach",
              "Parking Space"
            ]
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "PNG or JPG URL returned by POST /upload or listed by GET /upload/mine. Must be your own upload, at most 5MB, landscape (wider than tall) and at least 800 pixels wide and 400 pixels tall; any larger size is fine."
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "PNG or JPG URLs returned by POST /upload or listed by GET /upload/mine, in display order. Each must be your own upload, at most 5MB, any shape, with each side at least 400 pixels; any larger size is fine. Must not include the cover photo."
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "MP4, MOV or WebM URL returned by POST /upload/video or listed by GET /upload/mine. Must be your own upload with a playable video track, 5 seconds to 5 minutes long, at least 480p, at most 50MB."
          },
          "videoTourUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "maxLength": 255,
            "description": "Link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; stored as https without the #fragment",
            "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          "rooms": {
            "type": "array",
            "nullable": true,
            "maxItems": 50,
            "items": {
              "$ref": "#/components/schemas/HotelRoomDto"
            },
            "description": "Room types in display order (optional)"
          },
          "checkInTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Check-in time, 24-hour HH:MM (Nigeria time); 9:30 is stored as 09:30",
            "example": "14:00"
          },
          "checkOutTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Check-out time, 24-hour HH:MM (Nigeria time)",
            "example": "12:00"
          },
          "cancellationPolicy": {
            "type": "string",
            "enum": [
              "flexible",
              "moderate",
              "strict",
              "non_refundable"
            ],
            "example": "moderate"
          },
          "petsAllowed": {
            "type": "boolean",
            "default": false
          },
          "childrenWelcome": {
            "type": "boolean",
            "default": false
          },
          "smokingAllowed": {
            "type": "boolean",
            "default": false
          },
          "eventsAllowed": {
            "type": "boolean",
            "default": false,
            "description": "Events/parties allowed"
          },
          "additionalNote": {
            "type": "string",
            "nullable": true,
            "maxLength": 1000,
            "description": "Plain text; must contain letters",
            "example": "Quiet hours from 10 PM."
          }
        }
      },
      "UpdateHotelListingDto": {
        "type": "object",
        "description": "Partial update with the same rules as CreateDestinationListingDto. Leave a field out to keep it. Fields marked nullable can be cleared with null or an empty string; the others can be changed but not cleared. At least one field is required. Unknown fields are rejected.",
        "minProperties": 1,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/hotels/sub-categories",
            "example": "luxury_hotel"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000
          },
          "tags": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "maxLength": 30
            },
            "description": "Replaces all tags; [] removes them"
          },
          "postOnTimeline": {
            "type": "boolean"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number; stored as +234..."
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "amenities": {
            "type": "array",
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Replaces all amenities; [] removes them"
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "Replaces the cover photo; your own upload, at most 5MB, landscape, at least 800x400. Photos already on the listing can be sent back unchanged without being re-checked against these sizes"
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Replaces the whole gallery; your own uploads, must not include the cover photo"
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Replaces the video; null removes it"
          },
          "videoTourUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "maxLength": 255,
            "description": "Link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; stored as https without the #fragment",
            "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          "rooms": {
            "type": "array",
            "maxItems": 50,
            "items": {
              "$ref": "#/components/schemas/UpdateHotelRoomDto"
            },
            "description": "The complete list of room types after the update, in display order: rooms with an id are changed, rooms without one are added, current room types left out are removed. [] removes every room type. Leave out to keep them."
          },
          "checkInTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Check-in time, 24-hour HH:MM (Nigeria time); 9:30 is stored as 09:30",
            "example": "14:00"
          },
          "checkOutTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Check-out time, 24-hour HH:MM (Nigeria time)",
            "example": "12:00"
          },
          "cancellationPolicy": {
            "type": "string",
            "enum": [
              "flexible",
              "moderate",
              "strict",
              "non_refundable"
            ],
            "example": "moderate"
          },
          "petsAllowed": {
            "type": "boolean",
            "default": false
          },
          "childrenWelcome": {
            "type": "boolean",
            "default": false
          },
          "smokingAllowed": {
            "type": "boolean",
            "default": false
          },
          "eventsAllowed": {
            "type": "boolean",
            "default": false,
            "description": "Events/parties allowed"
          },
          "additionalNote": {
            "type": "string",
            "nullable": true,
            "maxLength": 1000,
            "description": "null or \"\" removes it. Plain text; must contain letters",
            "example": "Quiet hours from 10 PM."
          }
        }
      },
      "HotelListingSummary": {
        "type": "object",
        "description": "A listing card on the Hotels & Resorts page",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Idanre Hill"
          },
          "hospitalityCategory": {
            "$ref": "#/components/schemas/HospitalityCategory"
          },
          "category": {
            "type": "string",
            "example": "luxury_hotel"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "published"
            ]
          },
          "description": {
            "type": "string"
          },
          "city": {
            "type": "string",
            "nullable": true,
            "example": "Idanre"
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
          "coverPhotoUrl": {
            "type": "string",
            "nullable": true
          },
          "rating": {
            "$ref": "#/components/schemas/RatingSummary"
          },
          "isFavorite": {
            "type": "boolean",
            "description": "Browse pages (/hospitality/explore/...) only: the caller has favourited it. Not on My Listings."
          },
          "roomTypeCount": {
            "type": "integer",
            "example": 3
          },
          "lowestPricePerNight": {
            "type": "string",
            "nullable": true,
            "description": "Cheapest room type per night, decimal string; null when the hotel has no room types yet",
            "example": "35000.00"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "HotelListingResponse": {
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
      },
      "CreateArtsCultureListingDto": {
        "type": "object",
        "description": "Plain text only: HTML tags are rejected. Strings are trimmed; single-line fields have inner whitespace collapsed. For optional fields, null or an empty string means not provided. Unknown fields are rejected.",
        "required": [
          "name",
          "category",
          "description",
          "stateId",
          "city",
          "address",
          "latitude",
          "longitude",
          "phoneNumber",
          "coverPhotoUrl",
          "galleryPhotoUrls"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150,
            "description": "Must contain letters. Must be unique among the business's Cities & Destinations listings (case-insensitive), otherwise 409.",
            "example": "Discovery Museum"
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/arts-culture/sub-categories",
            "example": "museum"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000,
            "description": "Must contain letters. Line breaks are kept.",
            "example": "A historic granite outcrop overlooking Abeokuta."
          },
          "tags": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 30
            },
            "description": "Duplicates are removed (case-insensitive)",
            "example": [
              "history",
              "hiking"
            ]
          },
          "postOnTimeline": {
            "type": "boolean",
            "nullable": true,
            "default": false
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state, from GET /locations/countries/{countryId}/states"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "description": "Must contain letters",
            "example": "Abeokuta"
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255,
            "description": "Must contain letters",
            "example": "Ikija, Abeokuta"
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14,
            "description": "Map pin; must be in Nigeria",
            "example": 7.1608
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15,
            "description": "Map pin; must be in Nigeria",
            "example": 3.3483
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number. Accepts 08031234567, 0803 123 4567, 2348031234567 or +2348031234567; stored and returned as +2348031234567.",
            "example": "08031234567"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "maxLength": 254,
            "description": "A real address: domain with a TLD, no display name or IP host. The domain must exist and accept mail (checked in DNS). Stored in lowercase.",
            "example": "info@olumorock.ng"
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to a Facebook page or profile (facebook.com/\u003Cname\u003E, profile.php?id=\u003Cid\u003E or people/\u003Cname\u003E/\u003Cid\u003E). Posts, groups, share and search links are rejected. https:// may be omitted; returned as https://www.facebook.com/\u003Cname\u003E.",
            "example": "https://www.facebook.com/olumorock"
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an Instagram profile (instagram.com/\u003Chandle\u003E). Posts, reels and other pages are rejected; tracking parameters are dropped. Returned as https://www.instagram.com/\u003Chandle\u003E.",
            "example": "https://instagram.com/olumorock"
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Link to an X (Twitter) profile on x.com or twitter.com (handle up to 15 letters, digits or _). Posts and other pages are rejected. Returned as https://x.com/\u003Chandle\u003E.",
            "example": "https://x.com/olumorock"
          },
          "amenities": {
            "type": "array",
            "nullable": true,
            "maxItems": 30,
            "items": {
              "type": "string",
              "minLength": 1,
              "maxLength": 50
            },
            "description": "Preset chips or custom names. Duplicates are removed (case-insensitive).",
            "example": [
              "Beach",
              "Parking Space"
            ]
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "PNG or JPG URL returned by POST /upload or listed by GET /upload/mine. Must be your own upload, at most 5MB, landscape (wider than tall) and at least 800 pixels wide and 400 pixels tall; any larger size is fine."
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "PNG or JPG URLs returned by POST /upload or listed by GET /upload/mine, in display order. Each must be your own upload, at most 5MB, any shape, with each side at least 400 pixels; any larger size is fine. Must not include the cover photo."
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "MP4, MOV or WebM URL returned by POST /upload/video or listed by GET /upload/mine. Must be your own upload with a playable video track, 5 seconds to 5 minutes long, at least 480p, at most 50MB."
          },
          "videoTourUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "maxLength": 255,
            "description": "Link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; stored as https without the #fragment",
            "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          "openingTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Daily opening time, 24-hour HH:MM (Nigeria time); send with closingTime",
            "example": "10:00",
            "nullable": true
          },
          "closingTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "Daily closing time, 24-hour HH:MM; send with openingTime. Must differ from it; an earlier time means after midnight",
            "example": "18:00",
            "nullable": true
          },
          "ticketTiers": {
            "type": "array",
            "nullable": true,
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/TicketTierDto"
            },
            "description": "Admission tiers in display order (perks go in each tier's description). Leave out (or send []) for free entry."
          }
        }
      },
      "UpdateArtsCultureListingDto": {
        "type": "object",
        "description": "Partial update with the same rules as CreateDestinationListingDto. Leave a field out to keep it. Fields marked nullable can be cleared with null or an empty string; the others can be changed but not cleared. At least one field is required. Unknown fields are rejected.",
        "minProperties": 1,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 150
          },
          "category": {
            "type": "string",
            "description": "The `slug` of a sub-category from GET /hospitality/listings/arts-culture/sub-categories",
            "example": "museum"
          },
          "description": {
            "type": "string",
            "minLength": 20,
            "maxLength": 5000
          },
          "tags": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "type": "string",
              "maxLength": 30
            },
            "description": "Replaces all tags; [] removes them"
          },
          "postOnTimeline": {
            "type": "boolean"
          },
          "stateId": {
            "type": "string",
            "format": "uuid",
            "description": "A Nigerian state"
          },
          "city": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100
          },
          "address": {
            "type": "string",
            "minLength": 5,
            "maxLength": 255
          },
          "latitude": {
            "type": "number",
            "minimum": 4,
            "maximum": 14
          },
          "longitude": {
            "type": "number",
            "minimum": 2.5,
            "maximum": 15
          },
          "phoneNumber": {
            "type": "string",
            "description": "A valid Nigerian number; stored as +234..."
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true
          },
          "facebookUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "instagramUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "twitterUrl": {
            "type": "string",
            "format": "url",
            "nullable": true
          },
          "amenities": {
            "type": "array",
            "maxItems": 30,
            "items": {
              "type": "string",
              "maxLength": 50
            },
            "description": "Replaces all amenities; [] removes them"
          },
          "coverPhotoUrl": {
            "type": "string",
            "format": "url",
            "description": "Replaces the cover photo; your own upload, at most 5MB, landscape, at least 800x400. Photos already on the listing can be sent back unchanged without being re-checked against these sizes"
          },
          "galleryPhotoUrls": {
            "type": "array",
            "minItems": 3,
            "maxItems": 15,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "Replaces the whole gallery; your own uploads, must not include the cover photo"
          },
          "promotionalVideoUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "Replaces the video; null removes it"
          },
          "videoTourUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "maxLength": 255,
            "description": "Link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; stored as https without the #fragment",
            "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          "openingTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "A time left out is kept; the hours must end up both set or both null. Daily opening time, 24-hour HH:MM (Nigeria time); send with closingTime",
            "example": "10:00",
            "nullable": true
          },
          "closingTime": {
            "type": "string",
            "pattern": "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
            "description": "A time left out is kept; the hours must end up both set or both null. Daily closing time, 24-hour HH:MM; send with openingTime. Must differ from it; an earlier time means after midnight",
            "example": "18:00",
            "nullable": true
          },
          "ticketTiers": {
            "type": "array",
            "maxItems": 20,
            "items": {
              "$ref": "#/components/schemas/UpdateTicketTierDto"
            },
            "description": "The complete list of tiers after the update, in display order: tiers with an id are changed, tiers without one are added, current tiers left out are removed. [] removes every tier. Leave out to keep the tiers as they are."
          }
        }
      },
      "ArtsCultureListingSummary": {
        "type": "object",
        "description": "A listing card on the Arts & Culture page",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Idanre Hill"
          },
          "hospitalityCategory": {
            "$ref": "#/components/schemas/HospitalityCategory"
          },
          "category": {
            "type": "string",
            "example": "museum"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "published"
            ]
          },
          "description": {
            "type": "string"
          },
          "city": {
            "type": "string",
            "nullable": true,
            "example": "Idanre"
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
          "coverPhotoUrl": {
            "type": "string",
            "nullable": true
          },
          "rating": {
            "$ref": "#/components/schemas/RatingSummary"
          },
          "isFavorite": {
            "type": "boolean",
            "description": "Browse pages (/hospitality/explore/...) only: the caller has favourited it. Not on My Listings."
          },
          "ticketTierCount": {
            "type": "integer",
            "example": 5
          },
          "lowestTicketPrice": {
            "type": "string",
            "nullable": true,
            "description": "Cheapest admission tier, decimal string; null when there are no tiers (free entry)",
            "example": "1000.00"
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
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "ArtsCultureListingResponse": {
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
      },
      "HospitalityCategory": {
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
      },
      "HospitalitySubCategory": {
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
            "description": "Send as `category` when creating or updating any listing except an event; use in GET /hospitality/explore?categories=\u003Ccategory slug\u003E&subCategories=",
            "example": "music_entertainment"
          }
        }
      },
      "AdminHospitalitySubCategory": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "example": "Music & Entertainment"
          },
          "slug": {
            "type": "string",
            "description": "Never changes, even when renamed",
            "example": "music_entertainment"
          },
          "sortOrder": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000,
            "description": "Display order, lowest first; ties go by name",
            "example": 2
          },
          "listingCount": {
            "type": "integer",
            "description": "Listings using it (deleted ones not counted)",
            "example": 4
          }
        }
      },
      "AdminHospitalityCategory": {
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
          "sortOrder": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000,
            "description": "Display order, lowest first; ties go by name",
            "example": 2
          },
          "listingCount": {
            "type": "integer",
            "description": "Listings using it (deleted ones not counted)",
            "example": 4
          },
          "subCategories": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/AdminHospitalitySubCategory"
            },
            "description": "In display order"
          }
        }
      },
      "UpdateHospitalityCategoryDto": {
        "type": "object",
        "minProperties": 1,
        "description": "Send at least one field. Unknown fields are rejected, including `slug` and `listingType`.",
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 40,
            "description": "Short label for cards and chips; unique (case-insensitive)",
            "example": "Festival"
          },
          "fullName": {
            "type": "string",
            "minLength": 2,
            "maxLength": 60,
            "description": "Unique (case-insensitive)",
            "example": "Events & Festivals"
          },
          "sortOrder": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000,
            "description": "Display order, lowest first; ties go by name",
            "example": 2
          }
        }
      },
      "CreateHospitalitySubCategoryDto": {
        "type": "object",
        "required": [
          "name"
        ],
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 60,
            "description": "Plain text with letters; unique within the category (case-insensitive)",
            "example": "Beach & Resort"
          },
          "sortOrder": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000,
            "description": "Leave out to add it at the end",
            "example": 2
          }
        }
      },
      "UpdateHospitalitySubCategoryDto": {
        "type": "object",
        "minProperties": 1,
        "description": "Send at least one field. Unknown fields are rejected, including `slug`.",
        "properties": {
          "name": {
            "type": "string",
            "minLength": 2,
            "maxLength": 60,
            "description": "Plain text with letters; unique within the category (case-insensitive)",
            "example": "Beach & Resort"
          },
          "sortOrder": {
            "type": "integer",
            "minimum": 1,
            "maximum": 1000,
            "description": "Display order, lowest first; ties go by name",
            "example": 2
          }
        }
      },
      "HospitalityCategoryWithCount": {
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
      },
      "ExploreListingCard": {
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
      },
      "FavoriteListingCard": {
        "type": "object",
        "description": "A card on the Favourites page: an explore card plus when it was favourited",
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
            "example": true
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "favoritedAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "HospitalityFavoriteState": {
        "type": "object",
        "properties": {
          "listingId": {
            "type": "string",
            "format": "uuid"
          },
          "isFavorite": {
            "type": "boolean",
            "example": true
          },
          "favoritedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When it was first favourited"
          }
        }
      },
      "AnyListingResponse": {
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
      },
      "HospitalityListingHost": {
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
      },
      "CreateHospitalityTimelinePostDto": {
        "type": "object",
        "required": [
          "title",
          "module",
          "content"
        ],
        "description": "Unknown fields are rejected. At least one of mediaUrls or youtubeUrl is required.",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 3,
            "maxLength": 150,
            "description": "Plain text; must contain letters",
            "example": "Ojude Oba 2025 Horses Display"
          },
          "module": {
            "type": "string",
            "enum": [
              "events",
              "festival",
              "season",
              "documentary",
              "gist",
              "interview"
            ],
            "description": "From GET /hospitality/timeline/modules",
            "example": "festival"
          },
          "content": {
            "type": "string",
            "description": "Rich text (HTML) from the editor. Kept: p, br, strong/b, em/i, u, s, span, h1-h3, ol, ul, li, with text-align and font-size (inline style or Quill ql-align-*/ql-size-* classes). Everything else is removed. Visible text: 10 to 5,000 characters, must contain letters.",
            "example": "\u003Cp\u003EThe \u003Cstrong\u003EOjude Oba Festival\u003C/strong\u003E is an annual celebration of the Ijebu people.\u003C/p\u003E\u003Cul\u003E\u003Cli\u003EHorse parades\u003C/li\u003E\u003Cli\u003ECultural displays\u003C/li\u003E\u003C/ul\u003E"
          },
          "mediaUrls": {
            "type": "array",
            "nullable": true,
            "maxItems": 10,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "format": "url"
            },
            "description": "The caller's own uploads in display order (first = thumbnail): photos from POST /upload (PNG, JPG or WebP, at least 300px each side) and videos from POST /upload/video (MP4, MOV or WebM)."
          },
          "youtubeUrl": {
            "type": "string",
            "nullable": true,
            "description": "Event Link: one YouTube video (watch, youtu.be, shorts, live or embed link); stored as https://www.youtube.com/watch?v=\u003Cid\u003E",
            "example": "https://youtu.be/dQw4w9WgXcQ"
          }
        }
      },
      "HospitalityTimelineAuthor": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "description": "Business name for business owners (their personal name is not shared), otherwise first and last name",
            "example": "Events TV"
          },
          "businessName": {
            "type": "string",
            "nullable": true,
            "example": "Events TV"
          },
          "imgUrl": {
            "type": "string",
            "nullable": true
          }
        }
      },
      "HospitalityTimelinePostCard": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "title": {
            "type": "string",
            "example": "Ojude Oba 2025 Horses Display"
          },
          "module": {
            "type": "string",
            "enum": [
              "events",
              "festival",
              "season",
              "documentary",
              "gist",
              "interview"
            ]
          },
          "excerpt": {
            "type": "string",
            "description": "Plain-text start of the content (up to 200 characters)"
          },
          "thumbnail": {
            "type": "object",
            "nullable": true,
            "description": "The first photo or video; the YouTube video's picture (type youtube) when the post has no media",
            "properties": {
              "url": {
                "type": "string"
              },
              "type": {
                "type": "string",
                "enum": [
                  "image",
                  "video",
                  "youtube"
                ]
              },
              "duration": {
                "type": "number",
                "nullable": true,
                "description": "Seconds, videos only (the 20:08 badge)",
                "example": 1208
              }
            }
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "viewsCount": {
            "type": "integer",
            "description": "Unique viewers",
            "example": 2600
          },
          "likesCount": {
            "type": "integer",
            "example": 120
          },
          "commentsCount": {
            "type": "integer",
            "description": "Comments and replies",
            "example": 240
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "For \"5 days ago\""
          }
        }
      },
      "HospitalityTimelinePost": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "title": {
            "type": "string"
          },
          "module": {
            "type": "string",
            "enum": [
              "events",
              "festival",
              "season",
              "documentary",
              "gist",
              "interview"
            ]
          },
          "content": {
            "type": "string",
            "description": "Sanitised HTML; safe to render"
          },
          "contentText": {
            "type": "string",
            "description": "The same content as plain text"
          },
          "media": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "url": {
                  "type": "string"
                },
                "type": {
                  "type": "string",
                  "enum": [
                    "image",
                    "video"
                  ]
                },
                "width": {
                  "type": "integer",
                  "nullable": true
                },
                "height": {
                  "type": "integer",
                  "nullable": true
                },
                "duration": {
                  "type": "number",
                  "nullable": true
                }
              }
            }
          },
          "thumbnail": {
            "type": "object",
            "nullable": true,
            "description": "The first photo or video; the YouTube video's picture (type youtube) when the post has no media",
            "properties": {
              "url": {
                "type": "string"
              },
              "type": {
                "type": "string",
                "enum": [
                  "image",
                  "video",
                  "youtube"
                ]
              },
              "duration": {
                "type": "number",
                "nullable": true,
                "description": "Seconds, videos only (the 20:08 badge)",
                "example": 1208
              }
            }
          },
          "youtubeUrl": {
            "type": "string",
            "nullable": true,
            "example": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
          },
          "youtubeVideoId": {
            "type": "string",
            "nullable": true,
            "example": "dQw4w9WgXcQ"
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "isMine": {
            "type": "boolean"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "viewsCount": {
            "type": "integer",
            "description": "Unique viewers",
            "example": 2600
          },
          "likesCount": {
            "type": "integer",
            "example": 120
          },
          "commentsCount": {
            "type": "integer",
            "description": "Comments and replies",
            "example": 240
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
      },
      "CreateHospitalityTimelineCommentDto": {
        "type": "object",
        "required": [
          "content"
        ],
        "properties": {
          "content": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1000,
            "description": "Plain text; HTML is rejected",
            "example": "The horsemanship was a sight to behold."
          }
        }
      },
      "HospitalityTimelineComment": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "postId": {
            "type": "string",
            "format": "uuid"
          },
          "parentId": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "description": "The top-level comment, for replies"
          },
          "content": {
            "type": "string"
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "isMine": {
            "type": "boolean"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "likesCount": {
            "type": "integer",
            "example": 2
          },
          "repliesCount": {
            "type": "integer",
            "description": "Top-level comments only",
            "example": 3
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "CreateBlogDto": {
        "type": "object",
        "required": [
          "title"
        ],
        "description": "Unknown fields are rejected. Only title is required for a draft.",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 5,
            "maxLength": 150,
            "description": "Plain text; must contain letters",
            "example": "Ojude Oba 2025: A First-Timer's Guide to Nigeria's Most Colourful Festival"
          },
          "category": {
            "type": "string",
            "nullable": true,
            "enum": [
              "festival",
              "destination",
              "park",
              "hotel",
              "arts-culture"
            ],
            "description": "Which category of listings the blog is about: a slug from GET /hospitality/blogs/categories. Needed to schedule or publish",
            "example": "festival"
          },
          "location": {
            "type": "string",
            "nullable": true,
            "maxLength": 150,
            "example": "Ijebu-Ode, Ogun State"
          },
          "summary": {
            "type": "string",
            "nullable": true,
            "maxLength": 300,
            "description": "One or two sentences for the story card. Needed to schedule or publish",
            "example": "What to wear, where to sit and how to get there before you join thousands in Ijebu-Ode."
          },
          "content": {
            "type": "string",
            "nullable": true,
            "description": "The story as HTML from the editor. Needed to schedule or publish. Kept: p, br, strong/b, em/i, u, s, span, h2-h4 (h1 becomes h2), ol, ul, li, blockquote, cite, a, img (src, alt), figure, figcaption, hr, with text-align and font-size. Everything else is removed. Pictures must be uploaded with POST /upload first and used by URL (pasted base64 pictures are refused), at most 30. Visible text: at most 50,000 characters.",
            "example": "\u003Cp\u003EEvery year, on the third day after Eid al-Kabir, Ijebu-Ode comes alive.\u003C/p\u003E\u003Ch2\u003EBefore you go\u003C/h2\u003E\u003Cp\u003EBook your tickets early.\u003C/p\u003E\u003Cblockquote\u003E\u003Cp\u003EThe horses come last, and they are worth the wait.\u003C/p\u003E\u003C/blockquote\u003E"
          },
          "coverImageUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "The caller's own upload from POST /upload: JPG or PNG, wider than it is tall, at least 800 x 400 pixels, up to 5MB. Needed to schedule or publish"
          },
          "tags": {
            "type": "array",
            "maxItems": 10,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "minLength": 2,
              "maxLength": 30
            },
            "description": "A leading \"#\" is removed. Letters, numbers, spaces, hyphens and underscores",
            "example": [
              "OjudeOba",
              "Festivals",
              "IjebuOde"
            ]
          },
          "visibility": {
            "type": "string",
            "enum": [
              "public",
              "private"
            ],
            "default": "public",
            "description": "private is \"Only me\""
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "scheduled",
              "published"
            ],
            "default": "draft",
            "description": "draft: Save draft; scheduled: Schedule story; published: Publish now"
          },
          "publishAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Only with status scheduled, where it is required. Must include the timezone (+01:00 for Nigeria) and be between 1 minute and 12 months ahead",
            "example": "2026-12-24T09:00:00+01:00"
          },
          "emailWhenLive": {
            "type": "boolean",
            "default": false,
            "description": "\"Email me when it goes live\" (scheduled blogs)"
          }
        }
      },
      "UpdateBlogDto": {
        "type": "object",
        "description": "Only the fields sent are changed. tags replaces the whole list.",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 5,
            "maxLength": 150,
            "description": "Plain text; must contain letters",
            "example": "Ojude Oba 2025: A First-Timer's Guide to Nigeria's Most Colourful Festival"
          },
          "category": {
            "type": "string",
            "nullable": true,
            "enum": [
              "festival",
              "destination",
              "park",
              "hotel",
              "arts-culture"
            ],
            "description": "Which category of listings the blog is about: a slug from GET /hospitality/blogs/categories. Needed to schedule or publish",
            "example": "festival"
          },
          "location": {
            "type": "string",
            "nullable": true,
            "maxLength": 150,
            "example": "Ijebu-Ode, Ogun State"
          },
          "summary": {
            "type": "string",
            "nullable": true,
            "maxLength": 300,
            "description": "One or two sentences for the story card. Needed to schedule or publish",
            "example": "What to wear, where to sit and how to get there before you join thousands in Ijebu-Ode."
          },
          "content": {
            "type": "string",
            "nullable": true,
            "description": "The story as HTML from the editor. Needed to schedule or publish. Kept: p, br, strong/b, em/i, u, s, span, h2-h4 (h1 becomes h2), ol, ul, li, blockquote, cite, a, img (src, alt), figure, figcaption, hr, with text-align and font-size. Everything else is removed. Pictures must be uploaded with POST /upload first and used by URL (pasted base64 pictures are refused), at most 30. Visible text: at most 50,000 characters.",
            "example": "\u003Cp\u003EEvery year, on the third day after Eid al-Kabir, Ijebu-Ode comes alive.\u003C/p\u003E\u003Ch2\u003EBefore you go\u003C/h2\u003E\u003Cp\u003EBook your tickets early.\u003C/p\u003E\u003Cblockquote\u003E\u003Cp\u003EThe horses come last, and they are worth the wait.\u003C/p\u003E\u003C/blockquote\u003E"
          },
          "coverImageUrl": {
            "type": "string",
            "format": "url",
            "nullable": true,
            "description": "The caller's own upload from POST /upload: JPG or PNG, wider than it is tall, at least 800 x 400 pixels, up to 5MB. Needed to schedule or publish"
          },
          "tags": {
            "type": "array",
            "maxItems": 10,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "minLength": 2,
              "maxLength": 30
            },
            "description": "A leading \"#\" is removed. Letters, numbers, spaces, hyphens and underscores",
            "example": [
              "OjudeOba",
              "Festivals",
              "IjebuOde"
            ]
          },
          "visibility": {
            "type": "string",
            "enum": [
              "public",
              "private"
            ],
            "description": "private is \"Only me\""
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "scheduled",
              "published"
            ],
            "description": "draft: Save draft; scheduled: Schedule story; published: Publish now"
          },
          "publishAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Only with status scheduled, where it is required. Must include the timezone (+01:00 for Nigeria) and be between 1 minute and 12 months ahead",
            "example": "2026-12-24T09:00:00+01:00"
          },
          "emailWhenLive": {
            "type": "boolean",
            "description": "\"Email me when it goes live\" (scheduled blogs)"
          }
        }
      },
      "RateBlogDto": {
        "type": "object",
        "required": [
          "helpful"
        ],
        "properties": {
          "helpful": {
            "type": "boolean",
            "description": "true: \"Yes\"; false: \"Not really\"",
            "example": true
          }
        }
      },
      "TakeDownBlogDto": {
        "type": "object",
        "required": [
          "reason"
        ],
        "properties": {
          "reason": {
            "type": "string",
            "minLength": 5,
            "maxLength": 500,
            "description": "Shown to the author",
            "example": "Contains copied content."
          }
        }
      },
      "HospitalityBlogCategoryCount": {
        "type": "object",
        "properties": {
          "slug": {
            "type": "string",
            "enum": [
              "festival",
              "destination",
              "park",
              "hotel",
              "arts-culture"
            ],
            "example": "festival"
          },
          "name": {
            "type": "string",
            "example": "Festival"
          },
          "fullName": {
            "type": "string",
            "example": "Events & Festivals"
          },
          "blogsCount": {
            "type": "integer",
            "example": 12,
            "description": "Public blogs in this category"
          }
        }
      },
      "HospitalityBlogAuthorProfile": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "description": "Business name for business owners (their personal name is not shared), otherwise first and last name",
            "example": "Events TV"
          },
          "businessName": {
            "type": "string",
            "nullable": true,
            "example": "Events TV"
          },
          "imgUrl": {
            "type": "string",
            "nullable": true
          },
          "storiesCount": {
            "type": "integer",
            "example": 48,
            "description": "Public blogs"
          },
          "followersCount": {
            "type": "integer",
            "example": 128
          },
          "followedByMe": {
            "type": "boolean"
          },
          "isMe": {
            "type": "boolean",
            "description": "Hide the Follow button"
          }
        }
      },
      "HospitalityBlogCard": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "slug": {
            "type": "string",
            "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "url": {
            "type": "string",
            "description": "The blog's page on the website, for the Share button",
            "example": "https://kadamora.com/blogs/ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "title": {
            "type": "string"
          },
          "summary": {
            "type": "string",
            "nullable": true
          },
          "coverImageUrl": {
            "type": "string",
            "nullable": true
          },
          "category": {
            "type": "object",
            "nullable": true,
            "properties": {
              "slug": {
                "type": "string",
                "enum": [
                  "festival",
                  "destination",
                  "park",
                  "hotel",
                  "arts-culture"
                ],
                "example": "festival"
              },
              "name": {
                "type": "string",
                "example": "Festival"
              },
              "fullName": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "location": {
            "type": "string",
            "nullable": true,
            "example": "Ijebu-Ode, Ogun State"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "example": [
              "OjudeOba",
              "Festivals"
            ]
          },
          "wordCount": {
            "type": "integer",
            "example": 1284
          },
          "readingMinutes": {
            "type": "integer",
            "example": 6,
            "description": "\"6 min read\", at 200 words a minute"
          },
          "viewsCount": {
            "type": "integer",
            "example": 2431,
            "description": "Unique readers"
          },
          "likesCount": {
            "type": "integer",
            "example": 248
          },
          "commentsCount": {
            "type": "integer",
            "example": 36,
            "description": "Comments and replies"
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Null until first published"
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "savedByMe": {
            "type": "boolean"
          }
        }
      },
      "HospitalityMyBlogCard": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "slug": {
            "type": "string",
            "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "url": {
            "type": "string",
            "description": "The blog's page on the website, for the Share button",
            "example": "https://kadamora.com/blogs/ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "title": {
            "type": "string"
          },
          "summary": {
            "type": "string",
            "nullable": true
          },
          "coverImageUrl": {
            "type": "string",
            "nullable": true
          },
          "category": {
            "type": "object",
            "nullable": true,
            "properties": {
              "slug": {
                "type": "string",
                "enum": [
                  "festival",
                  "destination",
                  "park",
                  "hotel",
                  "arts-culture"
                ],
                "example": "festival"
              },
              "name": {
                "type": "string",
                "example": "Festival"
              },
              "fullName": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "location": {
            "type": "string",
            "nullable": true,
            "example": "Ijebu-Ode, Ogun State"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "example": [
              "OjudeOba",
              "Festivals"
            ]
          },
          "wordCount": {
            "type": "integer",
            "example": 1284
          },
          "readingMinutes": {
            "type": "integer",
            "example": 6,
            "description": "\"6 min read\", at 200 words a minute"
          },
          "viewsCount": {
            "type": "integer",
            "example": 2431,
            "description": "Unique readers"
          },
          "likesCount": {
            "type": "integer",
            "example": 248
          },
          "commentsCount": {
            "type": "integer",
            "example": 36,
            "description": "Comments and replies"
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Null until first published"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "scheduled",
              "published"
            ]
          },
          "visibility": {
            "type": "string",
            "enum": [
              "public",
              "private"
            ]
          },
          "publishAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "When a scheduled blog goes live"
          },
          "emailWhenLive": {
            "type": "boolean"
          },
          "savesCount": {
            "type": "integer",
            "example": 31
          },
          "helpfulCount": {
            "type": "integer",
            "example": 90
          },
          "notHelpfulCount": {
            "type": "integer",
            "example": 4
          },
          "takenDown": {
            "type": "object",
            "nullable": true,
            "description": "Set when an admin has hidden the blog",
            "properties": {
              "at": {
                "type": "string",
                "format": "date-time"
              },
              "reason": {
                "type": "string",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "editedAt": {
            "type": "string",
            "format": "date-time",
            "description": "\"Last edited 2 hours ago\""
          }
        }
      },
      "AdminHospitalityBlogCard": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "slug": {
            "type": "string",
            "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "url": {
            "type": "string",
            "description": "The blog's page on the website, for the Share button",
            "example": "https://kadamora.com/blogs/ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "title": {
            "type": "string"
          },
          "summary": {
            "type": "string",
            "nullable": true
          },
          "coverImageUrl": {
            "type": "string",
            "nullable": true
          },
          "category": {
            "type": "object",
            "nullable": true,
            "properties": {
              "slug": {
                "type": "string",
                "enum": [
                  "festival",
                  "destination",
                  "park",
                  "hotel",
                  "arts-culture"
                ],
                "example": "festival"
              },
              "name": {
                "type": "string",
                "example": "Festival"
              },
              "fullName": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "location": {
            "type": "string",
            "nullable": true,
            "example": "Ijebu-Ode, Ogun State"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "example": [
              "OjudeOba",
              "Festivals"
            ]
          },
          "wordCount": {
            "type": "integer",
            "example": 1284
          },
          "readingMinutes": {
            "type": "integer",
            "example": 6,
            "description": "\"6 min read\", at 200 words a minute"
          },
          "viewsCount": {
            "type": "integer",
            "example": 2431,
            "description": "Unique readers"
          },
          "likesCount": {
            "type": "integer",
            "example": 248
          },
          "commentsCount": {
            "type": "integer",
            "example": 36,
            "description": "Comments and replies"
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Null until first published"
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "takenDown": {
            "type": "object",
            "nullable": true,
            "description": "Set when an admin has hidden the blog",
            "properties": {
              "at": {
                "type": "string",
                "format": "date-time"
              },
              "reason": {
                "type": "string",
                "nullable": true
              }
            }
          }
        }
      },
      "HospitalityBlog": {
        "type": "object",
        "description": "The fields from status onwards are only sent to the blog's author.",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "slug": {
            "type": "string",
            "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "url": {
            "type": "string",
            "description": "The blog's page on the website, for the Share button",
            "example": "https://kadamora.com/blogs/ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
          },
          "title": {
            "type": "string"
          },
          "summary": {
            "type": "string",
            "nullable": true
          },
          "coverImageUrl": {
            "type": "string",
            "nullable": true
          },
          "category": {
            "type": "object",
            "nullable": true,
            "properties": {
              "slug": {
                "type": "string",
                "enum": [
                  "festival",
                  "destination",
                  "park",
                  "hotel",
                  "arts-culture"
                ],
                "example": "festival"
              },
              "name": {
                "type": "string",
                "example": "Festival"
              },
              "fullName": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "location": {
            "type": "string",
            "nullable": true,
            "example": "Ijebu-Ode, Ogun State"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "example": [
              "OjudeOba",
              "Festivals"
            ]
          },
          "wordCount": {
            "type": "integer",
            "example": 1284
          },
          "readingMinutes": {
            "type": "integer",
            "example": 6,
            "description": "\"6 min read\", at 200 words a minute"
          },
          "viewsCount": {
            "type": "integer",
            "example": 2431,
            "description": "Unique readers"
          },
          "likesCount": {
            "type": "integer",
            "example": 248
          },
          "commentsCount": {
            "type": "integer",
            "example": 36,
            "description": "Comments and replies"
          },
          "publishedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "Null until first published"
          },
          "content": {
            "type": "string",
            "nullable": true,
            "description": "Sanitised HTML; safe to render"
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityBlogAuthorProfile"
          },
          "isMine": {
            "type": "boolean"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "savedByMe": {
            "type": "boolean"
          },
          "myRating": {
            "type": "boolean",
            "nullable": true,
            "description": "The caller's answer to \"Was this story helpful?\"; null when not answered"
          },
          "status": {
            "type": "string",
            "enum": [
              "draft",
              "scheduled",
              "published"
            ]
          },
          "visibility": {
            "type": "string",
            "enum": [
              "public",
              "private"
            ]
          },
          "publishAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "When a scheduled blog goes live"
          },
          "emailWhenLive": {
            "type": "boolean"
          },
          "savesCount": {
            "type": "integer",
            "example": 31
          },
          "helpfulCount": {
            "type": "integer",
            "example": 90
          },
          "notHelpfulCount": {
            "type": "integer",
            "example": 4
          },
          "takenDown": {
            "type": "object",
            "nullable": true,
            "description": "Set when an admin has hidden the blog",
            "properties": {
              "at": {
                "type": "string",
                "format": "date-time"
              },
              "reason": {
                "type": "string",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "editedAt": {
            "type": "string",
            "format": "date-time",
            "description": "\"Last edited 2 hours ago\""
          }
        }
      },
      "HospitalityBlogStats": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "example": 8
          },
          "createdThisMonth": {
            "type": "integer",
            "example": 2,
            "description": "Months are calendar months in Nigeria"
          },
          "published": {
            "type": "integer",
            "example": 5
          },
          "publishedViews": {
            "type": "integer",
            "example": 2431,
            "description": "Views of the blogs that are published now"
          },
          "scheduled": {
            "type": "integer",
            "example": 2
          },
          "nextPublishAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "The next scheduled blog"
          },
          "drafts": {
            "type": "integer",
            "example": 1
          },
          "lastDraftEditedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "When a draft was last edited"
          },
          "totalViews": {
            "type": "integer",
            "example": 12400
          },
          "viewsThisMonth": {
            "type": "integer",
            "example": 1180
          },
          "viewsChangePercent": {
            "type": "integer",
            "nullable": true,
            "example": 18,
            "description": "This month so far against the same number of days of last month; null when there were no views then"
          }
        }
      },
      "HospitalityBlogReply": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "blogId": {
            "type": "string",
            "format": "uuid"
          },
          "parentId": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "description": "The comment whose thread a reply is in; null on comments"
          },
          "replyTo": {
            "type": "object",
            "nullable": true,
            "description": "Whom a reply answers (\"Replying to Tunde Afolabi\"); null on comments, and when that reply was deleted",
            "properties": {
              "commentId": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Tunde Afolabi"
              }
            }
          },
          "content": {
            "type": "string",
            "example": "Went last year and the horse parade was unreal."
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "isBlogAuthor": {
            "type": "boolean",
            "description": "Show the \"Author\" badge"
          },
          "isMine": {
            "type": "boolean"
          },
          "canDelete": {
            "type": "boolean"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "likesCount": {
            "type": "integer",
            "example": 24
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "HospitalityBlogComment": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "blogId": {
            "type": "string",
            "format": "uuid"
          },
          "parentId": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "description": "The comment whose thread a reply is in; null on comments"
          },
          "replyTo": {
            "type": "object",
            "nullable": true,
            "description": "Whom a reply answers (\"Replying to Tunde Afolabi\"); null on comments, and when that reply was deleted",
            "properties": {
              "commentId": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Tunde Afolabi"
              }
            }
          },
          "content": {
            "type": "string",
            "example": "Went last year and the horse parade was unreal."
          },
          "author": {
            "$ref": "#/components/schemas/HospitalityTimelineAuthor"
          },
          "isBlogAuthor": {
            "type": "boolean",
            "description": "Show the \"Author\" badge"
          },
          "isMine": {
            "type": "boolean"
          },
          "canDelete": {
            "type": "boolean"
          },
          "likedByMe": {
            "type": "boolean"
          },
          "likesCount": {
            "type": "integer",
            "example": 24
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "repliesCount": {
            "type": "integer",
            "example": 3
          },
          "replies": {
            "type": "array",
            "maxItems": 2,
            "items": {
              "$ref": "#/components/schemas/HospitalityBlogReply"
            },
            "description": "The first 2 replies, oldest first"
          }
        }
      },
      "BookingQuoteDto": {
        "type": "object",
        "required": [
          "listingId"
        ],
        "description": "Unknown fields are rejected. Which other fields apply depends on the listing type (see the endpoint).",
        "properties": {
          "listingId": {
            "type": "string",
            "format": "uuid",
            "description": "The listing being booked"
          },
          "ticketTierId": {
            "type": "string",
            "format": "uuid",
            "description": "Events & Festivals, Parks & Nature, Arts & Culture: the id of one of the listing's ticketTiers. Required for those; not sent for hotels or destinations"
          },
          "roomId": {
            "type": "string",
            "format": "uuid",
            "description": "Hotels & Resorts: the id of one of the hotel's rooms. Required for hotels; not sent for anything else"
          },
          "quantity": {
            "type": "integer",
            "minimum": 1,
            "maximum": 20,
            "default": 1,
            "description": "Number of tickets; for a hotel, number of rooms"
          },
          "date": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Tickets (every type except hotels): the day of the visit, Nigeria time. Required. An event's date must be one of its days; otherwise today up to a year ahead (a destination's within its dates)",
            "example": "2027-06-20"
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Hotels: arrival day. Required for hotels; today up to a year ahead",
            "example": "2027-06-20"
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Hotels: departure day, 1 to 30 nights after checkIn. Required for hotels",
            "example": "2027-06-22"
          },
          "guests": {
            "type": "integer",
            "minimum": 1,
            "maximum": 100,
            "default": 1,
            "description": "Hotels only: people staying. At most the room's maxGuests times the number of rooms"
          }
        }
      },
      "CreateBookingDto": {
        "type": "object",
        "required": [
          "listingId",
          "fullName",
          "email",
          "phoneNumber"
        ],
        "description": "The booking form. Unknown fields are rejected. Which selection fields apply depends on the listing type (see POST /hospitality/bookings/quote).",
        "properties": {
          "listingId": {
            "type": "string",
            "format": "uuid",
            "description": "The listing being booked"
          },
          "ticketTierId": {
            "type": "string",
            "format": "uuid",
            "description": "Events & Festivals, Parks & Nature, Arts & Culture: the id of one of the listing's ticketTiers. Required for those; not sent for hotels or destinations"
          },
          "roomId": {
            "type": "string",
            "format": "uuid",
            "description": "Hotels & Resorts: the id of one of the hotel's rooms. Required for hotels; not sent for anything else"
          },
          "quantity": {
            "type": "integer",
            "minimum": 1,
            "maximum": 20,
            "default": 1,
            "description": "Number of tickets; for a hotel, number of rooms"
          },
          "date": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Tickets (every type except hotels): the day of the visit, Nigeria time. Required. An event's date must be one of its days; otherwise today up to a year ahead (a destination's within its dates)",
            "example": "2027-06-20"
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Hotels: arrival day. Required for hotels; today up to a year ahead",
            "example": "2027-06-20"
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
            "description": "Hotels: departure day, 1 to 30 nights after checkIn. Required for hotels",
            "example": "2027-06-22"
          },
          "guests": {
            "type": "integer",
            "minimum": 1,
            "maximum": 100,
            "default": 1,
            "description": "Hotels only: people staying. At most the room's maxGuests times the number of rooms"
          },
          "remarks": {
            "type": "string",
            "maxLength": 500,
            "nullable": true,
            "description": "Optional note for the business. Plain text",
            "example": "We will arrive around noon"
          },
          "fullName": {
            "type": "string",
            "minLength": 2,
            "maxLength": 100,
            "example": "John Doe",
            "description": "Printed on the tickets"
          },
          "email": {
            "type": "string",
            "format": "email",
            "maxLength": 254,
            "example": "john@example.com",
            "description": "Where the tickets are sent"
          },
          "phoneNumber": {
            "type": "string",
            "example": "+2348000000000",
            "description": "A Nigerian number (08031234567, +2348031234567) or another country's starting with + and its code"
          }
        }
      },
      "VerifyBookingPaymentDto": {
        "type": "object",
        "required": [
          "reference"
        ],
        "properties": {
          "reference": {
            "type": "string",
            "pattern": "^BKG_[A-Za-z0-9-]{1,96}$",
            "example": "BKG_6f1c2d3e-4b5a-4c6d-9e8f-0a1b2c3d4e5f",
            "description": "From the redirect's ?reference=, or payment.reference"
          }
        }
      },
      "HospitalityBookingQuote": {
        "type": "object",
        "properties": {
          "listingId": {
            "type": "string",
            "format": "uuid"
          },
          "listingType": {
            "type": "string",
            "enum": [
              "city_destination",
              "event_festival",
              "park_nature",
              "hotel_resort",
              "arts_culture"
            ]
          },
          "ticketTierId": {
            "type": "string",
            "format": "uuid",
            "nullable": true
          },
          "roomId": {
            "type": "string",
            "format": "uuid",
            "nullable": true
          },
          "date": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "guests": {
            "type": "integer",
            "nullable": true
          },
          "itemName": {
            "type": "string",
            "example": "General Admission",
            "description": "The ticket type or room type; \"Entry\" for a destination"
          },
          "unitPrice": {
            "type": "number",
            "example": 15000,
            "description": "One ticket, or one room for one night"
          },
          "quantity": {
            "type": "integer",
            "example": 1
          },
          "nights": {
            "type": "integer",
            "nullable": true,
            "example": null,
            "description": "Hotels only"
          },
          "subtotal": {
            "type": "number",
            "example": 15000,
            "description": "unitPrice x quantity (x nights)"
          },
          "serviceFee": {
            "type": "number",
            "example": 750,
            "description": "Flat fee per paid booking; 0 for free tickets"
          },
          "total": {
            "type": "number",
            "example": 15750,
            "description": "subtotal + serviceFee: what the customer pays"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "remaining": {
            "type": "integer",
            "nullable": true,
            "example": 48,
            "description": "Tickets (or rooms) still free for that date; null when the listing doesn't limit them"
          },
          "available": {
            "type": "boolean",
            "example": true,
            "description": "false when fewer than quantity are left: show the sold-out message"
          }
        }
      },
      "HospitalityBookingPayment": {
        "type": "object",
        "properties": {
          "reference": {
            "type": "string",
            "example": "BKG_6f1c2d3e-4b5a-4c6d-9e8f-0a1b2c3d4e5f"
          },
          "provider": {
            "type": "string",
            "enum": [
              "FINCRA",
              "PAYSTACK"
            ]
          },
          "amount": {
            "type": "number",
            "example": 15750
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "paymentUrl": {
            "type": "string",
            "format": "url",
            "description": "Send the customer here to pay by card or bank transfer"
          },
          "holdExpiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "The tickets or rooms are held until then"
          }
        }
      },
      "HospitalityBooking": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "code": {
            "type": "string",
            "example": "KDM-2026-0001",
            "description": "The Booking ID shown to the customer and printed on the tickets"
          },
          "status": {
            "type": "string",
            "enum": [
              "pending",
              "confirmed",
              "failed",
              "refund_required",
              "expired",
              "cancelled"
            ],
            "description": "pending: waiting for payment (held until holdExpiresAt); expired: never paid; confirmed: paid, tickets emailed (checkedIn says whether the guest has checked in); failed: payment failed; refund_required: paid after selling out, to be refunded; cancelled: cancelled by the business (see cancellationReason and refund)"
          },
          "listing": {
            "type": "object",
            "description": "For the Order Summary. name is as it was when booked",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Ojude Oba Festival 2025"
              },
              "listingType": {
                "type": "string",
                "enum": [
                  "city_destination",
                  "event_festival",
                  "park_nature",
                  "hotel_resort",
                  "arts_culture"
                ]
              },
              "category": {
                "type": "string",
                "example": "Events & Festivals"
              },
              "coverPhotoUrl": {
                "type": "string",
                "format": "url",
                "nullable": true
              },
              "address": {
                "type": "string",
                "nullable": true
              },
              "city": {
                "type": "string",
                "example": "Ijebu-Ode"
              },
              "state": {
                "type": "string",
                "nullable": true,
                "example": "Ogun"
              },
              "location": {
                "type": "string",
                "example": "Ijebu-Ode, Ogun"
              },
              "startDate": {
                "type": "string",
                "format": "date",
                "nullable": true,
                "description": "Events only"
              },
              "endDate": {
                "type": "string",
                "format": "date",
                "nullable": true,
                "description": "Events only"
              },
              "times": {
                "type": "string",
                "nullable": true,
                "example": "08:00 - 18:00",
                "description": "Event times, opening hours or hotel check-in/out"
              },
              "expectedAttendees": {
                "type": "integer",
                "nullable": true,
                "example": 15000,
                "description": "Events only"
              }
            }
          },
          "ticketTierId": {
            "type": "string",
            "format": "uuid",
            "nullable": true
          },
          "roomId": {
            "type": "string",
            "format": "uuid",
            "nullable": true
          },
          "itemName": {
            "type": "string",
            "example": "General Admission",
            "description": "The ticket type or room type; \"Entry\" for a destination"
          },
          "unitPrice": {
            "type": "number",
            "example": 15000,
            "description": "One ticket, or one room for one night"
          },
          "quantity": {
            "type": "integer",
            "example": 1
          },
          "nights": {
            "type": "integer",
            "nullable": true,
            "example": null,
            "description": "Hotels only"
          },
          "subtotal": {
            "type": "number",
            "example": 15000,
            "description": "unitPrice x quantity (x nights)"
          },
          "serviceFee": {
            "type": "number",
            "example": 750,
            "description": "Flat fee per paid booking; 0 for free tickets"
          },
          "total": {
            "type": "number",
            "example": 15750,
            "description": "subtotal + serviceFee: what the customer pays"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "guests": {
            "type": "integer",
            "nullable": true
          },
          "date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "Tickets: the day of the visit"
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "totalText": {
            "type": "string",
            "example": "NGN 15,750"
          },
          "contact": {
            "type": "object",
            "properties": {
              "fullName": {
                "type": "string"
              },
              "email": {
                "type": "string"
              },
              "phoneNumber": {
                "type": "string"
              }
            }
          },
          "remarks": {
            "type": "string",
            "nullable": true
          },
          "reference": {
            "type": "string",
            "nullable": true,
            "description": "The payment reference; null for free tickets"
          },
          "holdExpiresAt": {
            "type": "string",
            "format": "date-time"
          },
          "paidAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "confirmedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "ticketsEmailed": {
            "type": "boolean",
            "description": "Whether the tickets have been emailed"
          },
          "paymentMethod": {
            "type": "string",
            "nullable": true,
            "example": "Card",
            "description": "As the payment provider reported it; null for free tickets or when it didn't say"
          },
          "checkInCode": {
            "type": "string",
            "nullable": true,
            "example": "4821",
            "description": "The guest's 4-digit check-in code, also printed on every ticket. Only while the booking is confirmed; the business never sees it"
          },
          "checkedIn": {
            "type": "boolean",
            "example": false
          },
          "checkedInAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancelledAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancellationReason": {
            "type": "string",
            "nullable": true,
            "example": "The festival grounds are closed for repairs that weekend",
            "description": "The business's reason, shown to the guest"
          },
          "refund": {
            "type": "object",
            "nullable": true,
            "description": "Money owed back to the guest: set when a paid booking is cancelled, or paid after selling out. null otherwise",
            "properties": {
              "status": {
                "type": "string",
                "enum": [
                  "pending",
                  "refunded"
                ],
                "description": "pending: to be sent; refunded: sent"
              },
              "amount": {
                "type": "number",
                "example": 45000
              },
              "refundedAt": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "CheckInBookingDto": {
        "type": "object",
        "required": [
          "code"
        ],
        "properties": {
          "code": {
            "type": "string",
            "pattern": "^[0-9]{4}$",
            "example": "4821",
            "description": "The 4-digit check-in code on the guest's ticket"
          }
        }
      },
      "CancelBookingDto": {
        "type": "object",
        "required": [
          "reason"
        ],
        "properties": {
          "reason": {
            "type": "string",
            "minLength": 5,
            "maxLength": 500,
            "example": "The festival grounds are closed for repairs that weekend",
            "description": "Sent to the guest. Plain text"
          }
        }
      },
      "MarkRefundedDto": {
        "type": "object",
        "properties": {
          "note": {
            "type": "string",
            "maxLength": 255,
            "nullable": true,
            "example": "Fincra refund ref RF-20261221-0042"
          }
        }
      },
      "HospitalityManagedBooking": {
        "type": "object",
        "description": "A booking as the business that owns the listing sees it. Never includes the guest's check-in code.",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "code": {
            "type": "string",
            "example": "KDM-2026-0001",
            "description": "The Booking ID"
          },
          "status": {
            "type": "string",
            "enum": [
              "pending",
              "confirmed",
              "cancelled",
              "failed",
              "refund_required",
              "expired"
            ],
            "description": "Booking Management only lists pending, confirmed and cancelled"
          },
          "guest": {
            "type": "object",
            "properties": {
              "fullName": {
                "type": "string",
                "example": "Alice Johnson"
              },
              "email": {
                "type": "string",
                "example": "alice.johnson@example.com"
              },
              "phoneNumber": {
                "type": "string",
                "example": "+2348031234567"
              }
            }
          },
          "listing": {
            "type": "object",
            "description": "The Event / Service column",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Ojude Oba Festival"
              },
              "listingType": {
                "type": "string"
              },
              "category": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "itemName": {
            "type": "string",
            "example": "General Admission"
          },
          "unitPrice": {
            "type": "number",
            "example": 15000
          },
          "quantity": {
            "type": "integer",
            "example": 3,
            "description": "The Tickets column (rooms, for a hotel)"
          },
          "guests": {
            "type": "integer",
            "nullable": true,
            "description": "Hotels only"
          },
          "date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "The Date column: the day of the visit, or the check-in day for a hotel"
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "nights": {
            "type": "integer",
            "nullable": true
          },
          "subtotal": {
            "type": "number",
            "example": 45000,
            "description": "The tickets or rooms, before the service fee"
          },
          "serviceFee": {
            "type": "number",
            "example": 750,
            "description": "Kadamora's fee"
          },
          "total": {
            "type": "number",
            "example": 45750,
            "description": "What the guest paid (Amount paid)"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "paymentMethod": {
            "type": "string",
            "nullable": true,
            "example": "Card"
          },
          "remarks": {
            "type": "string",
            "nullable": true
          },
          "paidAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "confirmedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "checkedIn": {
            "type": "boolean"
          },
          "checkedInAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancelledAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancellationReason": {
            "type": "string",
            "nullable": true
          },
          "refund": {
            "type": "object",
            "nullable": true,
            "properties": {
              "status": {
                "type": "string",
                "enum": [
                  "pending",
                  "refunded"
                ]
              },
              "amount": {
                "type": "number",
                "example": 45750
              },
              "refundedAt": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "AdminHospitalityRefund": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "code": {
            "type": "string",
            "example": "KDM-2026-0001",
            "description": "The Booking ID"
          },
          "status": {
            "type": "string",
            "enum": [
              "pending",
              "confirmed",
              "cancelled",
              "failed",
              "refund_required",
              "expired"
            ],
            "description": "Booking Management only lists pending, confirmed and cancelled"
          },
          "guest": {
            "type": "object",
            "properties": {
              "fullName": {
                "type": "string",
                "example": "Alice Johnson"
              },
              "email": {
                "type": "string",
                "example": "alice.johnson@example.com"
              },
              "phoneNumber": {
                "type": "string",
                "example": "+2348031234567"
              }
            }
          },
          "listing": {
            "type": "object",
            "description": "The Event / Service column",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Ojude Oba Festival"
              },
              "listingType": {
                "type": "string"
              },
              "category": {
                "type": "string",
                "example": "Events & Festivals"
              }
            }
          },
          "itemName": {
            "type": "string",
            "example": "General Admission"
          },
          "unitPrice": {
            "type": "number",
            "example": 15000
          },
          "quantity": {
            "type": "integer",
            "example": 3,
            "description": "The Tickets column (rooms, for a hotel)"
          },
          "guests": {
            "type": "integer",
            "nullable": true,
            "description": "Hotels only"
          },
          "date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "The Date column: the day of the visit, or the check-in day for a hotel"
          },
          "checkIn": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "checkOut": {
            "type": "string",
            "format": "date",
            "nullable": true
          },
          "nights": {
            "type": "integer",
            "nullable": true
          },
          "subtotal": {
            "type": "number",
            "example": 45000,
            "description": "The tickets or rooms, before the service fee"
          },
          "serviceFee": {
            "type": "number",
            "example": 750,
            "description": "Kadamora's fee"
          },
          "total": {
            "type": "number",
            "example": 45750,
            "description": "What the guest paid (Amount paid)"
          },
          "currency": {
            "type": "string",
            "example": "NGN"
          },
          "paymentMethod": {
            "type": "string",
            "nullable": true,
            "example": "Card"
          },
          "remarks": {
            "type": "string",
            "nullable": true
          },
          "paidAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "confirmedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "checkedIn": {
            "type": "boolean"
          },
          "checkedInAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancelledAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true
          },
          "cancellationReason": {
            "type": "string",
            "nullable": true
          },
          "refund": {
            "type": "object",
            "nullable": true,
            "properties": {
              "status": {
                "type": "string",
                "enum": [
                  "pending",
                  "refunded"
                ]
              },
              "amount": {
                "type": "number",
                "example": 45750
              },
              "refundedAt": {
                "type": "string",
                "format": "date-time",
                "nullable": true
              }
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "business": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string"
              }
            }
          },
          "reference": {
            "type": "string",
            "nullable": true,
            "description": "The payment reference (BKG_...) to find it at the provider"
          },
          "provider": {
            "type": "string",
            "enum": [
              "FINCRA",
              "PAYSTACK"
            ],
            "nullable": true
          },
          "why": {
            "type": "string",
            "enum": [
              "cancelled_by_business",
              "paid_after_sold_out"
            ]
          },
          "refundNote": {
            "type": "string",
            "nullable": true
          }
        }
      },
      "CursorPagination": {
        "type": "object",
        "description": "Load more: while hasMore is true, request the next page with cursor = nextCursor and the same filters.",
        "properties": {
          "limit": {
            "type": "integer",
            "example": 10
          },
          "hasMore": {
            "type": "boolean",
            "example": true
          },
          "nextCursor": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "description": "Null on the last page"
          }
        }
      },
      "HospitalityOwnerReview": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid"
          },
          "rating": {
            "type": "number",
            "minimum": 1,
            "maximum": 5,
            "example": 4.7
          },
          "comment": {
            "type": "string",
            "example": "This was my first time attending Ojude Oba and it exceeded every expectation."
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "The review date"
          },
          "reviewer": {
            "type": "object",
            "description": "The guest who wrote the review, as the card shows them. Nothing else about them is shared.",
            "properties": {
              "name": {
                "type": "string",
                "description": "First and last name",
                "example": "John David"
              },
              "imgUrl": {
                "type": "string",
                "nullable": true
              }
            }
          },
          "listing": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Ojude Oba Festival"
              },
              "listingType": {
                "type": "string",
                "enum": [
                  "city_destination",
                  "event_festival",
                  "park_nature",
                  "hotel_resort",
                  "arts_culture"
                ],
                "example": "event_festival"
              },
              "listingTypeLabel": {
                "type": "string",
                "description": "For the tag on the card",
                "example": "Events & Festivals"
              }
            }
          }
        }
      },
      "HospitalityReviewFilters": {
        "type": "object",
        "properties": {
          "listingTypes": {
            "type": "array",
            "description": "The \"All Listing\" dropdown",
            "items": {
              "type": "object",
              "properties": {
                "value": {
                  "type": "string",
                  "enum": [
                    "city_destination",
                    "event_festival",
                    "park_nature",
                    "hotel_resort",
                    "arts_culture"
                  ],
                  "example": "park_nature"
                },
                "label": {
                  "type": "string",
                  "example": "Parks & Nature"
                }
              }
            }
          },
          "listings": {
            "type": "array",
            "description": "The \"All Businesses\" dropdown: the caller's listings, by name",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "name": {
                  "type": "string",
                  "example": "Ojaja Park"
                },
                "listingType": {
                  "type": "string",
                  "enum": [
                    "city_destination",
                    "event_festival",
                    "park_nature",
                    "hotel_resort",
                    "arts_culture"
                  ],
                  "example": "event_festival"
                },
                "listingTypeLabel": {
                  "type": "string",
                  "description": "For the tag on the card",
                  "example": "Events & Festivals"
                }
              }
            }
          }
        }
      },
      "HospitalityCalendarItem": {
        "type": "object",
        "description": "One confirmed booking, as a block on the calendar",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "The booking's id"
          },
          "code": {
            "type": "string",
            "example": "KDM-2026-0042",
            "description": "The booking code"
          },
          "customerName": {
            "type": "string",
            "example": "Wellington David",
            "description": "The name given on the booking form"
          },
          "itemName": {
            "type": "string",
            "example": "G1",
            "description": "The ticket type or room type; \"Entry\" for a destination"
          },
          "quantity": {
            "type": "integer",
            "example": 1,
            "description": "Tickets, or rooms for a hotel"
          },
          "guests": {
            "type": "integer",
            "nullable": true,
            "example": 2,
            "description": "Hotels only"
          },
          "listing": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "format": "uuid"
              },
              "name": {
                "type": "string",
                "example": "Yankari Game Reserve - Resort"
              },
              "listingType": {
                "type": "string",
                "enum": [
                  "city_destination",
                  "event_festival",
                  "park_nature",
                  "hotel_resort",
                  "arts_culture"
                ],
                "example": "hotel_resort",
                "description": "Colours the block"
              },
              "listingTypeLabel": {
                "type": "string",
                "example": "Hotels & Resorts"
              }
            }
          },
          "allDay": {
            "type": "boolean",
            "example": false,
            "description": "True when the listing has no times (parks, destinations, or times not set)"
          },
          "start": {
            "type": "string",
            "nullable": true,
            "example": "2026-12-15T14:00:00+01:00",
            "description": "Nigeria time with its offset; null when allDay"
          },
          "end": {
            "type": "string",
            "nullable": true,
            "example": "2026-12-17T12:00:00+01:00",
            "description": "Null when allDay, or for an event with no end time"
          },
          "startDate": {
            "type": "string",
            "format": "date",
            "example": "2026-12-15",
            "description": "The first day the booking covers"
          },
          "endDate": {
            "type": "string",
            "format": "date",
            "example": "2026-12-17",
            "description": "The last day it covers: the check-out day for a hotel"
          }
        }
      },
      "HospitalityCalendar": {
        "type": "object",
        "properties": {
          "from": {
            "type": "string",
            "format": "date",
            "example": "2026-12-14"
          },
          "to": {
            "type": "string",
            "format": "date",
            "example": "2026-12-20"
          },
          "timeZone": {
            "type": "string",
            "example": "Africa/Lagos",
            "description": "Label the time column with this (WAT), not the viewer's zone"
          },
          "utcOffset": {
            "type": "string",
            "example": "+01:00"
          },
          "items": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/HospitalityCalendarItem"
            }
          },
          "truncated": {
            "type": "boolean",
            "example": false,
            "description": "True when more than 1000 bookings matched: narrow the filters or the days"
          }
        }
      }
    }
  },
  "paths": {
    "/hospitality/business": {
      "post": {
        "summary": "Submit event business details",
        "description": "Saves the business details and payout bank account of the authenticated user, and grants\nthem the `business_owner` role in the same transaction. Any logged-in user can call it;\nthis is how a user becomes a business owner. Each user can submit once (409 afterwards).\nThe response's `data.roles` holds the user's updated roles; refresh the client's session\nto pick them up (authorization reads roles from the database, not the token).\n`bankCode` comes from GET /payments/banks; the account name is resolved from the bank and returned.\n",
        "tags": [
          "Hospitality Businesses"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RegisterEventBusinessDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Business details saved and the `business_owner` role granted. `data.roles` holds the user's roles after\nsaving. The payout account is returned so the owner can confirm the bank's account name.\n",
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
                      "example": "Business details saved successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/EventBusinessRegistered"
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
            "description": "The body is invalid, the state doesn't exist, or the bank couldn't verify the account",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                },
                "examples": {
                  "validation": {
                    "summary": "Invalid fields (messages per field)",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Validation failed",
                      "data": null,
                      "errors": {
                        "accountNumber": [
                          "Account number must be exactly 10 digits"
                        ],
                        "acceptTerms": [
                          "You must accept the terms and conditions and privacy policy"
                        ]
                      }
                    }
                  },
                  "notJsonObject": {
                    "summary": "The body isn't a JSON object",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Request body must be a JSON object",
                      "data": null,
                      "errors": null
                    }
                  },
                  "unknownState": {
                    "summary": "stateId is a UUID but no such state",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "State not found",
                      "data": null,
                      "errors": null
                    }
                  },
                  "bankNotVerified": {
                    "summary": "The bank couldn't resolve the account number and bank code",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Could not verify the bank account. Check the bank and account number.",
                      "data": null,
                      "errors": null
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
          "409": {
            "description": "This user has already submitted business details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                },
                "example": {
                  "success": false,
                  "statusCode": 409,
                  "message": "Business details have already been submitted",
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
      },
      "get": {
        "summary": "Get my business details",
        "description": "The authenticated business owner's business details as submitted through POST /hospitality/business.\nThe payout bank account is not included; fetch it from GET /hospitality/business/bank-account.\nRequires the `business_owner` role. Returns 404 until business details have been submitted, so the\nfrontend can use it to decide whether to show the business details form.\n",
        "tags": [
          "Hospitality Businesses"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The business details",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Business details retrieved successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/EventBusiness"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "Business details have not been submitted yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/business/bank-account": {
      "get": {
        "summary": "Get my payout bank account",
        "description": "The bank account the business owner's earnings are paid into. `accountName` is the name the bank returned\nwhen the account was verified, not what the user typed. `bankCode` matches the codes from GET /payments/banks.\nOnly the owner can see it. Requires the `business_owner` role; returns 404 until business details have been\nsubmitted.\n",
        "tags": [
          "Hospitality Businesses"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The payout bank account",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Bank details retrieved successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/EventBusinessBankAccount"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "Business details have not been submitted yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs": {
      "get": {
        "summary": "List, search and filter blogs",
        "description": "The public blog page. No login needed. Only blogs that are published and public are listed.\n\nWith a token, `likedByMe` and `savedByMe` are set for the reader. **Popular stories**: `sort=most_viewed&limit=3`.\n**Stories by authors I follow**: `following=true` (needs a token).\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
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
            "name": "search",
            "description": "Words in the title, summary, location, tags or story. Every word must match. Blank means no search",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          },
          {
            "in": "query",
            "name": "category",
            "description": "One category, or several separated by commas, from GET /hospitality/blogs/categories. Blank means all",
            "schema": {
              "type": "string",
              "example": "festival,hotel"
            }
          },
          {
            "in": "query",
            "name": "tag",
            "description": "One tag, with or without the \"#\"; upper and lower case are the same",
            "schema": {
              "type": "string",
              "example": "OjudeOba"
            }
          },
          {
            "in": "query",
            "name": "location",
            "description": "Part of the blog's location",
            "schema": {
              "type": "string",
              "example": "Ogun"
            }
          },
          {
            "in": "query",
            "name": "authorId",
            "description": "Only this author's blogs",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "in": "query",
            "name": "following",
            "description": "true for only blogs by authors the caller follows. Needs a token",
            "schema": {
              "type": "boolean"
            }
          },
          {
            "in": "query",
            "name": "sort",
            "schema": {
              "type": "string",
              "enum": [
                "newest",
                "oldest",
                "most_viewed",
                "most_liked"
              ],
              "default": "newest"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "One page of blogs",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogCard"
                          }
                        },
                        "pagination": {
                          "$ref": "#/components/schemas/Pagination"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "description": "following=true without a token, or a token that is invalid or expired",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "summary": "Create a blog",
        "description": "**Any logged-in user** can write a blog. One endpoint does all three buttons of the form, by `status`:\n\n- `draft` (the default): **Save draft**. Only `title` is required.\n- `scheduled`: **Schedule story**. Also needs `publishAt`; the blog goes live within 30 seconds of that time.\n- `published`: **Publish now**.\n\nScheduling and publishing need a cover image, category, short summary and story. The 300 words and 2 tags in the\nchecklist are advice and are not enforced. Upload the cover and the pictures in the story with POST /upload first.\n\n`visibility: private` (\"Only me\") keeps the blog hidden from everyone else even once it is published.\nFollowers are notified the first time a blog becomes public.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateBlogDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Blog saved",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlog"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/blogs/categories": {
      "get": {
        "summary": "List blog categories",
        "description": "The listing categories a blog can be about, with how many public blogs each has. For the form's dropdown and the filters. No login needed.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The categories",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogCategoryCount"
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/mine": {
      "get": {
        "summary": "List my blogs",
        "description": "The **Created blogs** page: the caller's own blogs in every status. Tab counts come from GET /hospitality/blogs/mine/stats.\n",
        "tags": [
          "Hospitality Blogs"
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
              "default": 10
            }
          },
          {
            "in": "query",
            "name": "search",
            "description": "Words in the title, summary, location, tags or story. Every word must match. Blank means no search",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          },
          {
            "in": "query",
            "name": "status",
            "description": "A tab; leave out for All",
            "schema": {
              "type": "string",
              "enum": [
                "draft",
                "scheduled",
                "published"
              ]
            }
          },
          {
            "in": "query",
            "name": "sort",
            "schema": {
              "type": "string",
              "enum": [
                "newest",
                "oldest",
                "last_edited",
                "most_viewed"
              ],
              "default": "newest"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "One page of the caller's blogs",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityMyBlogCard"
                          }
                        },
                        "pagination": {
                          "$ref": "#/components/schemas/Pagination"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/blogs/mine/stats": {
      "get": {
        "summary": "Get my blog statistics",
        "description": "The five cards and the tab counts on the **Created blogs** page.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The statistics",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlogStats"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/blogs/saved": {
      "get": {
        "summary": "List my saved blogs",
        "description": "Blogs the caller saved, last saved first. Blogs that are no longer public are left out.\n",
        "tags": [
          "Hospitality Blogs"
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
          }
        ],
        "responses": {
          "200": {
            "description": "One page of saved blogs",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogCard"
                          }
                        },
                        "pagination": {
                          "$ref": "#/components/schemas/Pagination"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/blogs/authors/{authorId}": {
      "get": {
        "summary": "Get an author",
        "description": "The **Written by** card: name, picture, how many public stories and followers they have, and whether the caller follows them. List their blogs with `GET /hospitality/blogs?authorId=`. No login needed.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "authorId",
            "required": true,
            "description": "The author's user id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The author",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlogAuthorProfile"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such author, or they have no public blogs",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/authors/{authorId}/follow": {
      "post": {
        "summary": "Follow an author",
        "description": "The author is told, and the caller is notified when the author publishes a new public blog. Following twice changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "authorId",
            "required": true,
            "description": "The author's user id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Followed",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "authorId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "followedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "followersCount": {
                              "type": "integer",
                              "example": 128
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Following yourself",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such author, or they have no public blogs",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Unfollow an author",
        "description": "Unfollowing an author the caller doesn't follow changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "authorId",
            "required": true,
            "description": "The author's user id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Unfollowed (followedByMe is false)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "authorId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "followedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "followersCount": {
                              "type": "integer",
                              "example": 128
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Unfollowing yourself",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/blogs/comments/{commentId}/replies": {
      "get": {
        "summary": "List a comment's replies",
        "description": "Every reply in the comment's thread, oldest first. The comment list already carries the first 2; load page 1 here to show the rest. No login needed.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "description": "Comment id",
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
            "description": "One page of replies",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogReply"
                          }
                        },
                        "pagination": {
                          "$ref": "#/components/schemas/Pagination"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such comment, or the caller can't see its blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "summary": "Reply to a comment or a reply",
        "description": "Works on a reply too, as many times as people like: the new reply joins the same thread, and `replyTo` says whom it answers. Plain text, 1 to 1,000 characters. That person and the blog's author are notified.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "description": "The comment or reply being answered",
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
                "$ref": "#/components/schemas/CreateHospitalityTimelineCommentDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Reply added",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlogReply"
                        },
                        "commentsCount": {
                          "type": "integer",
                          "description": "The blog's total, replies included",
                          "example": 12
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment, or the caller can't see its blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/blogs/comments/{commentId}/like": {
      "post": {
        "summary": "Like a comment or reply",
        "description": "Liking twice changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "description": "Comment id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Liked",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "commentId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 24
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment, or the caller can't see its blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "summary": "Unlike a comment or reply",
        "description": "Unliking a comment the caller hasn't liked changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "description": "Comment id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Unliked (likedByMe is false)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "commentId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 24
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment, or the caller can't see its blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/comments/{commentId}": {
      "delete": {
        "summary": "Delete a comment or reply",
        "description": "By whoever wrote it, the blog's author, or an admin. Deleting a comment deletes its replies; deleting a reply keeps the replies to it. `canDelete` on each comment says whether to show the button.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "description": "Comment id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            }
                          }
                        },
                        "commentsCount": {
                          "type": "integer",
                          "description": "The blog's total, replies included",
                          "example": 12
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "Someone else's comment on someone else's blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such comment",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}": {
      "get": {
        "summary": "Get a blog",
        "description": "The blog page. No login needed for public blogs. Authors can also open their own drafts, scheduled and private\nblogs (the **Preview** button); for them the response also has `status`, `visibility`, `publishAt` and the other\nowner fields.\n\n`content` is sanitised HTML, safe to render. `url` is the link to **share**. Opening a blog doesn't count a view: call\nPOST /hospitality/blogs/{id}/view from the reader's browser.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "description": "The blog's slug (from its link) or its id",
            "schema": {
              "type": "string",
              "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The blog",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlog"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Edit, publish, schedule or unpublish a blog",
        "description": "The author only. Send just the fields to change; null or a blank string clears an optional one. `status` moves the blog:\n\n- `published`: **Publish now**, or **Update story** when it is already published (the publish date stays the same).\n- `scheduled` with `publishAt`: schedule it, or change the time. A published blog leaves the public page until then.\n- `draft`: **Save draft**. A published blog comes off the public page and keeps its likes, comments and link.\n\nLeave `status` out to keep the current one. The link (`slug`) follows the title until the blog is first published,\nthen never changes.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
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
                "$ref": "#/components/schemas/UpdateBlogDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Blog saved",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlog"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or it belongs to someone else",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete a blog",
        "description": "The author only. Deletes the blog with its likes, saves, ratings, views and comments. **This can't be undone.**\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or it belongs to someone else",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/related": {
      "get": {
        "summary": "Get related blogs",
        "description": "**More stories you'll love**: the most viewed in the same category, then the newest from the others. Never includes the blog itself. No login needed.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "description": "The blog's slug (from its link) or its id",
            "schema": {
              "type": "string",
              "example": "ojude-oba-2025-a-first-timers-guide-3f9a1c7e"
            }
          },
          {
            "in": "query",
            "name": "limit",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 12,
              "default": 3
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Related blogs",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogCard"
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/view": {
      "post": {
        "summary": "Count a view",
        "description": "Call once when a reader opens the blog, **from the browser**: a call from the website's server would make every reader\nlook like one person. No login needed; send the token when there is one. Calling again is harmless.\n\nEach reader counts once per blog, however often they return:\n- logged in: by account, on any device or network;\n- not logged in: by IP address, and by `X-Visitor-Id` when sent.\n\nReading logged out and then logging in still counts once. The author and bots are not counted. `counted` says whether\nthis call added a view.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "in": "header",
            "name": "X-Visitor-Id",
            "description": "Recommended. A random id (a UUID) the frontend creates once and keeps in localStorage. It recognises readers whose IP address changes, e.g. from Wi-Fi to mobile data. Ignored when malformed",
            "schema": {
              "type": "string",
              "pattern": "^[A-Za-z0-9_-]{8,100}$",
              "example": "4b0c7a52-7c1e-4a53-9f0e-2f1f3f6f7a11"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "View checked",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "counted": {
                              "type": "boolean",
                              "example": true
                            },
                            "viewsCount": {
                              "type": "integer",
                              "example": 2431
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/like": {
      "post": {
        "summary": "Like a blog",
        "description": "Liking twice changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Liked",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 248
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "summary": "Unlike a blog",
        "description": "Unliking a blog the caller hasn't liked changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Unliked (likedByMe is false)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 248
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/save": {
      "post": {
        "summary": "Save a blog",
        "description": "Adds it to GET /hospitality/blogs/saved. Saving twice changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Saved",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "savedByMe": {
                              "type": "boolean",
                              "example": true
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "summary": "Remove a blog from my saved list",
        "description": "Removing a blog that isn't saved changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Removed (savedByMe is false)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "savedByMe": {
                              "type": "boolean",
                              "example": true
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/rating": {
      "put": {
        "summary": "Answer \"Was this story helpful?\"",
        "description": "One answer per reader; sending it again changes it. Authors can't rate their own blog. Only the author sees the totals.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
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
                "$ref": "#/components/schemas/RateBlogDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Answer saved",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "myRating": {
                              "type": "boolean",
                              "nullable": true,
                              "example": true
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "Your own blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "summary": "Remove my answer",
        "description": "Removing an answer that isn't there changes nothing.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Answer removed (myRating is null)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "object",
                          "properties": {
                            "blogId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "myRating": {
                              "type": "boolean",
                              "nullable": true,
                              "example": true
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "Your own blog",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/blogs/{id}/comments": {
      "get": {
        "summary": "List a blog's comments",
        "description": "A page of comments, each with its first 2 replies and `repliesCount`. **Load more comments**: request the next `page` until `pagination.totalPages`. `pagination.total` counts comments only; `commentsCount` includes replies. No login needed.\n",
        "tags": [
          "Hospitality Blogs"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "id",
            "required": true,
            "description": "Blog id",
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
          },
          {
            "in": "query",
            "name": "sort",
            "description": "top is most liked first",
            "schema": {
              "type": "string",
              "enum": [
                "newest",
                "oldest",
                "top"
              ],
              "default": "newest"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "One page of comments",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 200
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityBlogComment"
                          }
                        },
                        "commentsCount": {
                          "type": "integer",
                          "description": "The blog's total, replies included",
                          "example": 12
                        },
                        "pagination": {
                          "$ref": "#/components/schemas/Pagination"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "description": "A token was sent but it is invalid or expired. Refresh it, or send none",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "summary": "Comment on a blog",
        "description": "Plain text, 1 to 1,000 characters, no HTML. The blog's author is notified.\n",
        "tags": [
          "Hospitality Blogs"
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
            "description": "Blog id",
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
                "$ref": "#/components/schemas/CreateHospitalityTimelineCommentDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Comment added",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBlogComment"
                        },
                        "commentsCount": {
                          "type": "integer",
                          "description": "The blog's total, replies included",
                          "example": 12
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/BadRequest"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such blog, or the caller can't see it",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "The caller's own blog, which is not public yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/bookings/quote": {
      "post": {
        "summary": "Price a selection (the Order Summary)",
        "description": "Works out what the booking form's current selection costs, and how many tickets or rooms are left, without\nholding anything. Call it whenever the ticket type, number of tickets, date, room or stay dates change, and\nshow the result in the Order Summary. The same rules as POST /hospitality/bookings apply, with the same\nerror messages, so the form can show them before the customer continues.\n\nWhich fields to send depends on the listing's `listingType`:\n- `event_festival`, `park_nature`, `arts_culture`: `ticketTierId` (one of the listing's `ticketTiers`),\n  `quantity` and `date`. An event's date must be one of the days it runs.\n- `city_destination`: `quantity` and `date`. Destinations have one entry price (the listing's `price`), so no\n  `ticketTierId`.\n- `hotel_resort` (the form with Room Type): `roomId` (one of the hotel's `rooms`), `quantity` (rooms),\n  `checkIn`, `checkOut` and `guests`. Hotels have no ticket types.\n\nDates are Nigeria calendar days (YYYY-MM-DD). `serviceFee` is a flat fee per paid booking (none on free\ntickets). `remaining` is null when the listing doesn't limit how many it sells; an event's tickets count\nacross the whole event, a park's or museum's per day, and a hotel's rooms per night.\n",
        "tags": [
          "Hospitality Bookings"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/BookingQuoteDto"
              },
              "examples": {
                "event": {
                  "summary": "Event tickets",
                  "value": {
                    "listingId": "4b2f7f0e-8a43-4f4e-9f1e-0d6a1c2b3e4f",
                    "ticketTierId": "9c1d2e3f-4a5b-4c6d-8e7f-1a2b3c4d5e6f",
                    "quantity": 1,
                    "date": "2027-06-20"
                  }
                },
                "hotel": {
                  "summary": "Hotel stay",
                  "value": {
                    "listingId": "4b2f7f0e-8a43-4f4e-9f1e-0d6a1c2b3e4f",
                    "roomId": "1f2e3d4c-5b6a-4987-8a6b-5c4d3e2f1a0b",
                    "quantity": 1,
                    "checkIn": "2027-06-20",
                    "checkOut": "2027-06-22",
                    "guests": 2
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The price and availability",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBookingQuote"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "A field is missing or wrong, with an error per field (e.g. `date` outside the event's days, `guests` more than the room sleeps)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "The listing doesn't exist or isn't published"
          },
          "409": {
            "description": "The listing can't be booked (it sells no tickets, or the event or destination's dates are over)"
          }
        }
      }
    },
    "/hospitality/bookings": {
      "post": {
        "summary": "Book tickets or a hotel stay and start the payment",
        "description": "The \"Continue to Payment\" button. Send the selection (see POST /hospitality/bookings/quote for which fields\neach listing type takes) plus the contact information. `remarks` is optional. The price always comes from the\nlisting, never from the request.\n\nThe tickets or rooms are held for 30 minutes (`payment.holdExpiresAt`). Then:\n1. Send the customer to `payment.paymentUrl`, the payment provider's checkout page, where they pay by card or\n   bank transfer. Kadamora never sees card details, so don't collect them on our own form.\n2. The provider sends them back to the redirect page with `?reference=BKG_...`; call\n   POST /hospitality/bookings/verify with it.\n3. Once the payment is confirmed (by that call or by the provider's webhook, whichever comes first) the\n   booking becomes `confirmed` and the tickets are emailed to `email` as a PDF, exactly once.\n\nA free ticket (price 0) is confirmed at once: `payment` is null and the tickets are emailed right away.\n\nA payment that arrives after the hold ran out still confirms the booking if there is room. If the tickets\nsold out in the meantime the booking becomes `refund_required` and the customer must be refunded.\n",
        "tags": [
          "Hospitality Bookings"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateBookingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Booking made. Pay at `payment.paymentUrl`, or, for free tickets, it is already confirmed",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "booking": {
                              "$ref": "#/components/schemas/HospitalityBooking"
                            },
                            "payment": {
                              "nullable": true,
                              "allOf": [
                                {
                                  "$ref": "#/components/schemas/HospitalityBookingPayment"
                                }
                              ]
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "A field is missing or wrong, with an error per field",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "The listing doesn't exist or isn't published"
          },
          "409": {
            "description": "Sold out or not enough left (\"Only 2 VIP tickets are left\"), or the listing can't be booked"
          },
          "429": {
            "description": "Too many requests"
          },
          "502": {
            "description": "The payment provider couldn't start the payment; nothing is held. Try again shortly"
          }
        }
      }
    },
    "/hospitality/bookings/verify": {
      "post": {
        "summary": "Confirm a booking's payment",
        "description": "Call when the customer returns from the checkout page (the redirect carries `?reference=BKG_...`). The\nserver asks the payment provider whether it was paid in full; if so the booking is confirmed and the tickets\nare emailed. Safe to call again: the tickets are emailed once, even if the provider's webhook confirms the\nsame payment at the same time. You can only verify your own bookings; other references return 404.\n\nA bank transfer can take a while to arrive: 202 means \"not yet\", so show a waiting state and call again\n(the webhook also confirms it and emails the tickets when it arrives).\n",
        "tags": [
          "Hospitality Bookings"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/VerifyBookingPaymentDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Paid and confirmed (the \"Booking Confirmed!\" page); the tickets have been emailed",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBooking"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "202": {
            "description": "The provider hasn't received the payment yet. Try again in a moment"
          },
          "400": {
            "description": "The payment failed, or the reference is malformed"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          },
          "409": {
            "description": "Paid after the hold ran out and the tickets or rooms sold out (the booking is `refund_required`), or the business cancelled the booking"
          }
        }
      }
    },
    "/hospitality/bookings/mine": {
      "get": {
        "summary": "My bookings",
        "description": "The logged-in user's bookings, newest first.",
        "tags": [
          "Hospitality Bookings"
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
              "default": 10
            }
          },
          {
            "in": "query",
            "name": "status",
            "description": "Only bookings in this status. `pending` is waiting for payment; `expired` was never paid",
            "schema": {
              "type": "string",
              "enum": [
                "pending",
                "confirmed",
                "failed",
                "refund_required",
                "expired"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A page of bookings",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "items": {
                              "type": "array",
                              "items": {
                                "$ref": "#/components/schemas/HospitalityBooking"
                              }
                            },
                            "pagination": {
                              "$ref": "#/components/schemas/Pagination"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid page, limit or status"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/bookings/manage": {
      "get": {
        "summary": "Booking Management (business owner)",
        "description": "The bookings for the caller's listings, newest first: paid (`confirmed`, with `checkedIn` once the guest is\nchecked in), `cancelled`, and unpaid ones while their tickets are held (`pending`). Failed and abandoned\nbookings are left out. The guest's check-in code is never included.\n\n`date` is the day of the visit, or the check-in day for a hotel. `total` is what the guest paid;\n`subtotal` is the tickets or rooms, before Kadamora's `serviceFee`.\n",
        "tags": [
          "Hospitality Booking Management"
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
              "default": 10
            }
          },
          {
            "in": "query",
            "name": "status",
            "description": "The \"All Bookings\" dropdown. `confirmed` includes checked-in bookings; `checked_in` is only those",
            "schema": {
              "type": "string",
              "enum": [
                "pending",
                "confirmed",
                "checked_in",
                "cancelled"
              ]
            }
          },
          {
            "in": "query",
            "name": "search",
            "description": "Booking ID, guest name or email, or listing name",
            "schema": {
              "type": "string",
              "maxLength": 100
            }
          },
          {
            "in": "query",
            "name": "listingId",
            "description": "Only this listing's bookings",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A page of bookings (empty when the caller has no business)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "items": {
                              "type": "array",
                              "items": {
                                "$ref": "#/components/schemas/HospitalityManagedBooking"
                              }
                            },
                            "pagination": {
                              "$ref": "#/components/schemas/Pagination"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid page, limit, status, search or listingId"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "listingId isn't one of the caller's listings"
          }
        }
      }
    },
    "/hospitality/bookings/manage/{id}": {
      "get": {
        "summary": "One booking of my listings (Booking Details)",
        "description": "Only the business that owns the listing can see it; anyone else gets 404.",
        "tags": [
          "Hospitality Booking Management"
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
            "description": "The booking's id or code (KDM-2026-0001)",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The booking",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityManagedBooking"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/hospitality/bookings/manage/{id}/check-in": {
      "post": {
        "summary": "Check in a guest",
        "description": "Enter the 4-digit check-in code printed on the guest's ticket (every ticket of a booking has the same code).\nChecks in the whole booking (e.g. 3 x General Admission) once. Only a paid booking that isn't cancelled, and\nonly on its day (a hotel stay: from the check-in day to the check-out day, Nigeria time).\n\nAfter 5 wrong codes for the same booking, further attempts get 429 for 15 minutes.\n",
        "tags": [
          "Hospitality Booking Management"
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
            "description": "The booking's id or code (KDM-2026-0001)",
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CheckInBookingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Checked in (`checkedIn` true, `checkedInAt` set)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityManagedBooking"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Wrong code (`errors.code`), or not 4 digits"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          },
          "409": {
            "description": "Already checked in, cancelled, not paid, or not the booking's day"
          },
          "429": {
            "description": "Too many wrong codes for this booking; try again in 15 minutes"
          }
        }
      }
    },
    "/hospitality/bookings/manage/{id}/cancel": {
      "post": {
        "summary": "Cancel a booking, with a reason",
        "description": "Cancels a paid booking that hasn't been checked in. `reason` is required and is sent to the guest, by email\nand in the app. The tickets or rooms go back on sale and the guest's tickets stop working.\n\nA paid booking is then owed a refund of everything the guest paid (`refund.status` pending, `refund.amount`).\nRefunds are sent by Kadamora from the payment provider's dashboard, not automatically; the guest is told when\nit has been sent. Unpaid (pending) bookings can't be cancelled: they lapse when their hold ends.\n",
        "tags": [
          "Hospitality Booking Management"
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
            "description": "The booking's id or code (KDM-2026-0001)",
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CancelBookingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Cancelled",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityManagedBooking"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Missing or invalid reason"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          },
          "409": {
            "description": "Already cancelled, not paid, or the guest has checked in"
          },
          "429": {
            "description": "Too many requests"
          }
        }
      }
    },
    "/hospitality/bookings/{id}": {
      "get": {
        "summary": "One of my bookings",
        "description": "By id or by booking code (KDM-2026-0001). Only the person who made the booking can see it.",
        "tags": [
          "Hospitality Bookings"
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
            "description": "The booking's id or code",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The booking",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityBooking"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/hospitality/bookings/{id}/tickets": {
      "get": {
        "summary": "Download the tickets (PDF)",
        "description": "The \"Download Tickets\" button: the same PDF that was emailed. One page per ticket, each with a QR code of its\nticket number (KDM-2026-0001-1, -2, ...) and the booking's 4-digit check-in code; a hotel stay has one\nreservation page. Only for confirmed bookings (409 once cancelled).\n",
        "tags": [
          "Hospitality Bookings"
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
            "description": "The booking's id or code",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The tickets",
            "content": {
              "application/pdf": {
                "schema": {
                  "type": "string",
                  "format": "binary"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          },
          "409": {
            "description": "The booking isn't paid (yet)"
          }
        }
      }
    },
    "/hospitality/calendar/filters": {
      "get": {
        "summary": "Get the Calendar page's filter options",
        "description": "The options for the Calendar page's two dropdowns, in one call (the same options as the Reviews page):\n\n- `listingTypes` for \"All Listing\": every listing type with its label. Send the `value` as `listingType`.\n- `listings` for \"All Businesses\": the caller's listings (any status, not deleted), sorted by name. Send\n  the `id` as `listingId`. Each has its `listingType`, so the page can show only the listings of the type\n  picked in the other dropdown.\n",
        "tags": [
          "Hospitality Calendar"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The filter options",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Calendar filters retrieved successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityReviewFilters"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/calendar": {
      "get": {
        "summary": "Get my bookings for the Calendar page",
        "description": "The business owner's confirmed bookings across all their listings, on the days from `from` to `to`\n(Nigeria calendar days, both included, at most 42 days). The page sends the days of the view it shows: one\nday, a week (e.g. Mon 15 to Sun 21) or a month. \"Today\" and the arrows just change `from` and `to`.\n\nOnly paid (or free) bookings are shown: pending, expired, failed and refund-due bookings are left out.\nA hotel stay is included when any of its days, check-out day included, falls in the range, and an event that\nruns past midnight is included on the day it ends too, so `start` can be before `from`. Bookings of a\nlisting that was deleted later are still shown, since they were paid for.\n\n**Times.** Customers book a day (or check-in and check-out days), not a time slot, so the times come from\nthe listing, the same times printed on the tickets. All times are Nigeria time (WAT, UTC+01:00, no\ndaylight saving); `start` and `end` carry the offset.\n- Hotels & Resorts: `start` is the check-in day at the hotel's check-in time, `end` the check-out day at its\n  check-out time. One booking spans several days: draw it across them.\n- Events & Festivals: the visit day from the event's start time to its end time (`end` is the next day when\n  the end time is not after the start time). No end time: `end` is null, so draw a short block at `start`.\n- Arts & Culture: the visit day, from opening to closing time.\n- Parks & Nature and Cities & Destinations have no times: `allDay` is true.\nA listing that lacks the times it needs is `allDay` too. When `allDay` is true, `start` and `end` are null:\ndraw it on the days from `startDate` to `endDate`.\n\n**Colour** the block by `listing.listingType` (the legend: Parks & Nature, Cities & Destinations,\nHotels & Resorts, Events & Festivals, Arts & Culture).\n\n**Filters** (combine freely; leave out, or send empty, for All):\n- `listingType`: \"All Listing\", one listing type.\n- `listingId`: \"All Businesses\", one of the caller's listings (ids from GET /hospitality/calendar/filters).\n  Another owner's listing gives 404.\n- `search`: words in the customer's name, the listing's name, the ticket or room type, or the booking code.\n\nItems come sorted by day, all-day bookings first, then by start time. At most 1000 are returned; when\nthere are more, `truncated` is true and the page should ask the user to narrow the filters or the days.\n",
        "tags": [
          "Hospitality Calendar"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "query",
            "name": "from",
            "required": true,
            "description": "The first day shown, YYYY-MM-DD (Nigeria time)",
            "schema": {
              "type": "string",
              "format": "date",
              "example": "2026-12-14"
            }
          },
          {
            "in": "query",
            "name": "to",
            "required": true,
            "description": "The last day shown (included), YYYY-MM-DD. `from` to `to` can be at most 42 days, counting both",
            "schema": {
              "type": "string",
              "format": "date",
              "example": "2026-12-20"
            }
          },
          {
            "in": "query",
            "name": "listingType",
            "schema": {
              "type": "string",
              "enum": [
                "city_destination",
                "event_festival",
                "park_nature",
                "hotel_resort",
                "arts_culture"
              ]
            }
          },
          {
            "in": "query",
            "name": "listingId",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "in": "query",
            "name": "search",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The bookings on the days asked for",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Calendar retrieved successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityCalendar"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Missing or invalid days, a range over 42 days or ending before it starts, or an invalid filter or search (per-field messages in `errors`)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                },
                "examples": {
                  "missingDays": {
                    "summary": "from and to not sent",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Query validation failed",
                      "data": null,
                      "errors": {
                        "from": [
                          "from is required: the first day shown, YYYY-MM-DD"
                        ],
                        "to": [
                          "to is required: the last day shown, YYYY-MM-DD"
                        ]
                      }
                    }
                  },
                  "badRange": {
                    "summary": "More than 42 days, or to before from",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Validation failed",
                      "data": null,
                      "errors": {
                        "to": [
                          "The calendar can show at most 42 days at once"
                        ]
                      }
                    }
                  },
                  "notARealDay": {
                    "summary": "A day that doesn't exist",
                    "value": {
                      "success": false,
                      "statusCode": 400,
                      "message": "Validation failed",
                      "data": null,
                      "errors": {
                        "from": [
                          "from is not a real date"
                        ]
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "`listingId` is not one of the caller's listings",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/events": {
      "get": {
        "summary": "List upcoming events and festivals",
        "description": "The Upcoming Events section: published events that haven't ended, ones already under way first, then the\nsoonest. Events & Festivals only. For Load More, request the next `page` until `pagination.totalPages`.\n\nPublic: no token needed. With a token, `isFavorite` says whether the user has favourited each event; without\none it is always false.\n\nOn the card: `details.eventType.name` is the sub-category label, `details.expectedAttendees` the expected\nnumber, `details.startDate` to `details.endTime` the dates and times (Nigeria time), and `isFree` means show\nFree Entry instead of `startingPrice`.\n",
        "tags": [
          "Hospitality Events"
        ],
        "security": [
          {

          },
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
            "name": "subCategories",
            "description": "Event sub-category slugs from GET /hospitality/listings/events/sub-categories, comma-separated or repeated.\nBlank (the All tab) means all.\n",
            "schema": {
              "type": "string",
              "example": "cultural_traditional"
            }
          },
          {
            "in": "query",
            "name": "search",
            "description": "Words matched (case-insensitive) against the event's name, city, state, sub-category, tags and\ndescription. Every word must match somewhere. Blank means no search.\n",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          }
        ],
        "responses": {
          "200": {
            "description": "One page of upcoming events",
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
                      "example": "Events retrieved successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/ExploreListingCard"
                      }
                    },
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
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
                    "subCategories": [
                      "subCategories for festival must be one or more of: corporate_events, music_entertainment, cultural_traditional"
                    ]
                  }
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/events/featured": {
      "get": {
        "summary": "List featured events and festivals",
        "description": "The Featured Events section: up to `limit` events, best first, in the same card format as\nGET /hospitality/events. Takes the same filters, so the section can follow the selected tab and search.\n\n**Temporary rule:** how events become featured hasn't been decided. Until then these are the events the\nrecommended ranking puts first (rating, number of reviews, how soon they start, how new they are). The request\nand response will stay the same when the real rule is added. A featured event can also appear in the upcoming\nlist.\n\nPublic: no token needed. With a token, `isFavorite` says whether the user has favourited each event.\n",
        "tags": [
          "Hospitality Events"
        ],
        "security": [
          {

          },
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "query",
            "name": "limit",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 12,
              "default": 4
            }
          },
          {
            "in": "query",
            "name": "subCategories",
            "description": "Event sub-category slugs from GET /hospitality/listings/events/sub-categories, comma-separated or repeated.\nBlank (the All tab) means all.\n",
            "schema": {
              "type": "string",
              "example": "cultural_traditional"
            }
          },
          {
            "in": "query",
            "name": "search",
            "description": "Words matched (case-insensitive) against the event's name, city, state, sub-category, tags and\ndescription. Every word must match somewhere. Blank means no search.\n",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The featured events (not paginated); empty when no event matches",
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
                      "example": "Featured events retrieved successfully"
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
                    "subCategories": [
                      "subCategories for festival must be one or more of: corporate_events, music_entertainment, cultural_traditional"
                    ]
                  }
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/explore": {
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
    },
    "/hospitality/explore/categories": {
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
    },
    "/hospitality/explore/listings/{id}": {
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
    },
    "/hospitality/explore/listings/{id}/reviews": {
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
      },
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
    },
    "/hospitality/favorites": {
      "get": {
        "summary": "My favourite listings",
        "description": "The caller's favourite listings of every type, most recently favourited first, as the same cards as\nGET /hospitality/explore plus `favoritedAt` (`isFavorite` is always true here).\n\nListings that have been unpublished or deleted, or whose business or owner account has been deleted, are\nleft out (an unpublished listing comes back if it is published again). Events that have ended and\ndestinations whose dates are over are kept, so check `availability` to show them as past.\n\nUnknown query parameters are rejected.\n",
        "tags": [
          "Hospitality Favorites"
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
            "description": "Category slugs from GET /hospitality/explore/categories, comma-separated (`festival,hotel`) or repeated.\nBlank means all categories.\n",
            "schema": {
              "type": "string",
              "example": "hotel"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "One page of favourites. No favourites is not an error: `data` is `[]` and `pagination.total` is 0.\n",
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
                        "$ref": "#/components/schemas/FavoriteListingCard"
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
                          "example": 3
                        },
                        "totalPages": {
                          "type": "integer",
                          "example": 1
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
                  "invalidPaging": {
                    "summary": "Bad paging values",
                    "value": {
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
    },
    "/hospitality/favorites/{listingId}": {
      "post": {
        "summary": "Add a listing to my favourites",
        "description": "Favourites a published listing of any type (the heart). Safe to repeat: favouriting a listing that already\nis one returns 200 and keeps the original `favoritedAt`. No request body.\n",
        "tags": [
          "Hospitality Favorites"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "listingId",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Was already a favourite; nothing changed",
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
                      "example": "Already in favourites"
                    },
                    "data": {
                      "$ref": "#/components/schemas/HospitalityFavoriteState"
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
          "201": {
            "description": "Added to favourites",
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
                      "example": "Added to favourites"
                    },
                    "data": {
                      "$ref": "#/components/schemas/HospitalityFavoriteState"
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
            "description": "No published listing with this id: not a UUID, doesn't exist, a draft or deleted, or its business or\nowner account has been deleted.\n",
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
      },
      "delete": {
        "summary": "Remove a listing from my favourites",
        "description": "Un-favourites a listing. Safe to repeat: removing a listing that isn't a favourite returns 200 too. Works\nfor a listing that has since been unpublished, so it can always be cleared from the list.\n",
        "tags": [
          "Hospitality Favorites"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "listingId",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Not a favourite (any more)",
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
                      "example": "Removed from favourites",
                      "description": "\"Not in favourites\" when it wasn't one"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "listingId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "isFavorite": {
                          "type": "boolean",
                          "example": false
                        }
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
          "401": {
            "$ref": "#/components/responses/SessionUnauthorized"
          },
          "403": {
            "$ref": "#/components/responses/AccountNotActive"
          },
          "404": {
            "description": "No listing with this id",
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
    },
    "/hospitality/listings/destinations": {
      "post": {
        "summary": "Create a Cities & Destinations listing",
        "description": "Creates and publishes a Cities & Destinations listing from the whole form (basic information,\nlocation & contact, amenities, media) in one request.\n\n**Before calling**\n- The user needs the `business_owner` role and must have submitted business details (POST /hospitality/business).\n- Upload media first and send the returned URLs: photos through POST /upload, the video through POST /upload/video.\n  Files uploaded earlier can be reused: GET /upload/mine lists them. Only the caller's own uploads are accepted.\n\n**Rules beyond the field schema**\n- Plain text only: HTML tags are rejected. Strings are trimmed; blank text counts as missing.\n- For optional fields, `null` or `\"\"` means not provided. Unknown fields are rejected.\n- `category` is the `slug` of a sub-category from GET /hospitality/listings/destinations/sub-categories.\n- `fromDate` and `toDate` are sent together or not at all; `toDate` is not before `fromDate` and not in the past.\n- The state must be Nigerian and the map pin must be inside Nigeria.\n- Photos are checked against what Cloudinary measured at upload: real PNG/JPG images, at most 5MB each.\n  Sizes are minimums, not exact sizes: any larger photo is fine.\n  Cover: landscape (wider than tall), at least 800 pixels wide and 400 tall. Gallery: any shape, each side at\n  least 400 pixels. On update, photos the listing already has aren't re-checked for size. POST /upload returns each\n  photo's `width` and `height`, so the form can warn about a photo that is too small as soon as it is uploaded.\n- Photo and video error messages are written for the person filling in the form and can be shown as they are.\n  They name the photo by its position and, when known, its file name: `Gallery photo 5 (\"beach.jpg\") is too small ...`.\n  A URL that isn't one of the caller's uploads gets `... couldn't be found. Please upload it again`.\n- Gallery: 3 to 15 unique photos, none of them the cover photo.\n- Promotional video: a real MP4/MOV/WebM with a video track, 5 seconds to 5 minutes, at least 480p, at most 50MB.\n- Phone: a valid Nigerian number in any common format; stored as +234...\n- Email: the domain must exist and accept mail.\n- Social links must be profile or page links on the right site; they are stored in a standard form.\n- Tags and amenities are de-duplicated (case-insensitive), keeping the first spelling.\n- A business can't have two Cities & Destinations listings with the same name (case-insensitive): 409.\n- Rate limit: 20 requests per minute per user.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateDestinationListingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Listing published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Listing published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/DestinationListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Either validation failed (`message: \"Validation failed\"`, per-field messages in `errors`), which includes the\nemail domain and media checks, or a rule checked against the data failed (message only): state not found,\nstate not in Nigeria, only one of fromDate/toDate sent, toDate before fromDate or in the past, cover photo\nalso in the gallery.\n",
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
                    "galleryPhotoUrls": [
                      "Gallery photo 3 (\"beach.jpg\") is too small (480 × 320 pixels) and would look blurry. Please choose a larger photo, any shape, with each side at least 400 pixels. Original photos from a phone or camera usually work; screenshots and photos saved from WhatsApp are often too small"
                    ],
                    "promotionalVideoUrl": [
                      "The promotional video couldn't be found. Please upload it again"
                    ],
                    "phoneNumber": [
                      "Phone number is not a valid Nigerian phone number"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role, or has not submitted business details yet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                },
                "example": {
                  "success": false,
                  "statusCode": 403,
                  "message": "Submit your business details before creating a listing",
                  "data": null,
                  "errors": null
                }
              }
            }
          },
          "409": {
            "description": "The business already has a Cities & Destinations listing with this name",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "List my Cities & Destinations listings",
        "description": "The caller's own Cities & Destinations listings, newest first, as cards: cover photo, name, location,\ndescription, dates, price and rating. Deleted listings are not included.\nRequires the `business_owner` role. Returns an empty list if business details haven't been submitted.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
          }
        ],
        "responses": {
          "200": {
            "description": "The caller's listings",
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
                        "$ref": "#/components/schemas/DestinationListingSummary"
                      }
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
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/listings/destinations/sub-categories": {
      "get": {
        "summary": "List the Cities & Destinations sub-categories",
        "description": "The Category options for the destination form, in display order: Natural Landmark, Tourist Destination, Coastal\nCity, Cultural Hub, Historical Town. Show `name`; send `slug` as `category` when creating or updating a\ndestination, or as `subCategories` in GET /hospitality/explore?categories=destination. Public: no token needed.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "The sub-categories (not paginated)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Sub-categories retrieved successfully"
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalitySubCategory"
                          }
                        }
                      }
                    }
                  ]
                },
                "example": {
                  "success": true,
                  "statusCode": 200,
                  "message": "Sub-categories retrieved successfully",
                  "data": [
                    {
                      "id": "8d1f3c52-6b0e-4c1a-9a51-2f7c9e4b1a20",
                      "name": "Natural Landmark",
                      "slug": "natural_landmark"
                    },
                    {
                      "id": "3f0a7c1e-52d4-4b8e-8c65-91d2b7e4f013",
                      "name": "Tourist Destination",
                      "slug": "tourist_destination"
                    }
                  ],
                  "errors": null
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/listings/destinations/{id}": {
      "get": {
        "summary": "Get one of my Cities & Destinations listings",
        "description": "Everything the listing page shows: general details (name, location, dates, expected number, price),\nthe About text, location pin, contact and social links, amenities, cover photo, gallery, promotional video\nand the overall rating. Only the owner can fetch it; other owners' and deleted listings return 404.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/DestinationListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such listing among the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Update one of my Cities & Destinations listings",
        "description": "Partial update; every field follows the same rules as when creating the listing.\n\n- Leave a field out to keep its current value.\n- Optional fields (dates, price, expected number, email, social links, promotional video) can be cleared with\n  `null` or `\"\"`. Required fields can be changed but not cleared.\n- `galleryPhotoUrls` replaces the whole gallery (3 to 15 photos). `coverPhotoUrl` and `promotionalVideoUrl`\n  replace the current file. Media must be your own uploads, with the same size and quality rules as creation.\n- Dates: both or neither; changing them re-checks that toDate isn't before fromDate or in the past.\n- A new name must not match another of your Cities & Destinations listings (409).\n- An empty body is rejected.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
                "$ref": "#/components/schemas/UpdateDestinationListingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Listing updated; returns the full listing",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/DestinationListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`), empty body, or a cross-field rule failed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such listing among the caller's listings (or it was deleted)"
          },
          "409": {
            "description": "Another of your Cities & Destinations listings already has this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete one of my Cities & Destinations listings",
        "description": "Soft delete: the listing is marked deleted (`isDeleted = true`, `deletedAt` set) and stops appearing in every\nlisting and review endpoint. Nothing is removed from the database. Deleting it again returns 404.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
            "description": "Listing deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such listing among the caller's listings (or it was already deleted)"
          }
        }
      }
    },
    "/hospitality/listings/destinations/{id}/reviews": {
      "get": {
        "summary": "List a Cities & Destinations listing's reviews",
        "description": "Reviews newest first, with the listing's overall rating in `summary` (average to one decimal, and count).\nAny logged-in user can read reviews of a published listing; the owner can always read their own listing's.\nDeleted listings return 404.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
            "description": "The reviews",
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
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid page or limit"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such listing, or it is not published, deleted, or its business or owner account has been deleted"
          }
        }
      },
      "post": {
        "summary": "Rate and review a Cities & Destinations listing",
        "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published listing.\nOne review per user per listing (409 for a second one); owners can't review their own listing (403).\nThe listing owner is notified.\n",
        "tags": [
          "Hospitality Listings: Cities & Destinations"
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
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The caller owns this listing"
          },
          "404": {
            "description": "No such listing, or it is not published, deleted, or its business or owner account has been deleted"
          },
          "409": {
            "description": "The caller has already reviewed this listing"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/listings/parks": {
      "post": {
        "summary": "Create a Parks & Nature listing",
        "description": "Creates and publishes a Parks & Nature listing from the whole form (basic information, location & contact,\namenities, media, ticketing) in one request.\n\nThe basic information, location & contact, amenities and media fields follow exactly the same rules as\nPOST /hospitality/listings/destinations (business details required, own uploads only, Nigerian state and map\npin, phone/email/social link checks, 3 to 15 gallery photos). Parks have no dates, price or expected number;\nprices are ticket tiers instead.\n\n`category` is the `slug` of a sub-category from GET /hospitality/listings/parks/sub-categories.\n\n**Ticketing**\n- `ticketTiers` is the list of tiers in display order, up to 20. Leave it out (or send []) for free entry.\n- Each tier: name (2 to 60 characters, unique within the listing, case-insensitive), price in naira (0 for\n  free, at most 2 decimal places), available quantity (1 to 1,000,000) and an optional description.\n- Errors on a tier are reported as `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`, e.g. `ticketTiers.1.price`.\n- A business can't have two Parks & Nature listings with the same name (409).\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateParkListingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Listing published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Listing published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/ParkListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E` and repeated tier\nnames), or a rule checked against the data failed: state not found or not in Nigeria, cover photo also in\nthe gallery.\n",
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
                    "ticketTiers.1.price": [
                      "Ticket price cannot be negative"
                    ],
                    "ticketTiers.2.availableQuantity": [
                      "Available quantity must be at least 1"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role, or has not submitted business details yet"
          },
          "409": {
            "description": "The business already has a Parks & Nature listing with this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "List my Parks & Nature listings",
        "description": "The caller's own Parks & Nature listings, newest first, as cards: cover photo, name, location, description,\nrating, number of ticket tiers and the cheapest ticket price. Deleted listings are not included.\n`lowestTicketPrice` is null when the park has no ticket tiers (show \"Free Entry\").\nRequires the `business_owner` role.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
          }
        ],
        "responses": {
          "200": {
            "description": "The caller's parks",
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
                        "$ref": "#/components/schemas/ParkListingSummary"
                      }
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
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/listings/parks/sub-categories": {
      "get": {
        "summary": "List the Parks & Nature sub-categories",
        "description": "The Category options for the park form, in display order: National Park, Wildlife Reserve, Nature Reserve,\nBotanical Garden. Show `name`; send `slug` as `category` when creating or updating a park, or as\n`subCategories` in GET /hospitality/explore?categories=park. Public: no token needed.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "The sub-categories (not paginated)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Sub-categories retrieved successfully"
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalitySubCategory"
                          }
                        }
                      }
                    }
                  ]
                },
                "example": {
                  "success": true,
                  "statusCode": 200,
                  "message": "Sub-categories retrieved successfully",
                  "data": [
                    {
                      "id": "8d1f3c52-6b0e-4c1a-9a51-2f7c9e4b1a20",
                      "name": "National Park",
                      "slug": "national_park"
                    },
                    {
                      "id": "3f0a7c1e-52d4-4b8e-8c65-91d2b7e4f013",
                      "name": "Wildlife Reserve",
                      "slug": "wildlife_reserve"
                    }
                  ],
                  "errors": null
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/listings/parks/{id}": {
      "get": {
        "summary": "Get one of my Parks & Nature listings",
        "description": "Everything the park page shows: general details, the About text, location pin, contact and social links,\namenities, cover photo, gallery, promotional video, ticket types (in display order) and the overall rating.\nOnly the owner can fetch it; other owners' and deleted listings return 404.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
            "description": "The park",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/ParkListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such park among the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Update one of my Parks & Nature listings",
        "description": "Partial update; every field follows the same rules as when creating the park.\n\n- Leave a field out to keep its current value. Optional fields (email, social links, promotional video) can\n  be cleared with `null` or `\"\"`; required fields can be changed but not cleared.\n- `galleryPhotoUrls` replaces the whole gallery; `coverPhotoUrl` and `promotionalVideoUrl` replace the file.\n- **Ticket tiers:** `ticketTiers` is the complete list after the update, in display order. A tier with the\n  `id` of one of this park's tiers is updated; a tier without an `id` is added; current tiers left out are\n  removed (kept in the database as deleted so bookings that used them keep their history). `[]` removes\n  every tier. Leave `ticketTiers` out to keep the tiers as they are.\n- A new name must not match another of your Parks & Nature listings (409). An empty body is rejected.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
                "$ref": "#/components/schemas/UpdateParkListingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Park updated; returns the full listing with its current tiers",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/ParkListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`, an `id` that\nisn't one of this park's tiers, or repeated tier names), empty body, or a cross-field rule failed\n",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such park among the caller's listings (or it was deleted)"
          },
          "409": {
            "description": "Another of your Parks & Nature listings already has this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete one of my Parks & Nature listings",
        "description": "Soft delete: the park is marked deleted (`isDeleted = true`, `deletedAt` set) and stops appearing in every\nlisting and review endpoint. Nothing is removed from the database. Deleting it again returns 404.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
            "description": "Park deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such park among the caller's listings (or it was already deleted)"
          }
        }
      }
    },
    "/hospitality/listings/parks/{id}/reviews": {
      "get": {
        "summary": "List a Parks & Nature listing's reviews",
        "description": "Reviews newest first, with the park's overall rating in `summary` (average to one decimal, and count).\nAny logged-in user can read reviews of a published park; the owner can always read their own park's.\nDeleted parks, and ids of other listing types, return 404.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
            "description": "The reviews",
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
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid page or limit"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such park, or it is not published, deleted, or its business or owner account has been deleted"
          }
        }
      },
      "post": {
        "summary": "Rate and review a Parks & Nature listing",
        "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published park.\nOne review per user per park (409 for a second one); owners can't review their own park (403).\nThe park owner is notified.\n",
        "tags": [
          "Hospitality Listings: Parks & Nature"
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
            "description": "Review added; `summary` is the park's updated overall rating",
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
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The caller owns this park"
          },
          "404": {
            "description": "No such park, or it is not published, deleted, or its business or owner account has been deleted"
          },
          "409": {
            "description": "The caller has already reviewed this park"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/listings/events": {
      "post": {
        "summary": "Create an Events & Festivals listing",
        "description": "Creates and publishes an Events & Festivals listing from the whole form (event details, location & contact,\nschedule, media, ticketing) in one request.\n\nThe name, description, tags, location & contact, amenities and media fields follow exactly the same rules as\nPOST /hospitality/listings/destinations (business details required, own uploads only, Nigerian state and map\npin, phone/email/social link checks, 3 to 15 gallery photos).\n\n**Event details**\n- `eventType` is the `id` of a sub-category from GET /hospitality/listings/events/sub-categories. It must exist\n  and belong to Events & Festivals. The listing's `category` is set to its slug, so `category` can be left out;\n  if sent, it must be that slug.\n- `expectedAttendees` is optional (1 to 10,000,000).\n- `videoTourUrl` (optional) must link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok; it is\n  stored as https without the #fragment. This is separate from the uploaded `promotionalVideoUrl`.\n\n**Start and end** (Nigeria time, WAT; no timezone in the input)\n- `startDate` + `startTime` are required: the event starts then. It can't be in the past and must be within 3 years.\n- `endDate` + `endTime` are optional: the event ends then, which must be after the start (at most a year later).\n  An event can run past midnight, e.g. starting 2026-12-19 at 20:00 and ending 2026-12-20 at 05:00.\n- `endTime` without `endDate`: the event ends that time on its start day (so it must be after `startTime`).\n- `endDate` without `endTime`: the event ends sometime on that day. Neither: the event has no set end.\n- The response also gives `startsAt` / `endsAt` as exact moments for countdowns and sorting.\n\n**Schedule** (`scheduleItems`, optional, up to 50 items)\n- Each item: `date` (YYYY-MM-DD, not in the past, within 3 years), `time` (24-hour HH:MM; \"9:30\" is stored\n  as \"09:30\"), `title`, `stateId` (a Nigerian state), `city` and an optional `description`.\n- Every activity must fall between the event's start and end, and the same activity can't be listed twice\n  at the same date and time. The schedule is returned in date and time order.\n\n**Ticketing** (`ticketTiers`, optional, up to 20): same rules as Parks & Nature. Leave out for a free event.\n\nErrors on list items are reported per item, e.g. `scheduleItems.2.time` or `ticketTiers.0.price`.\nA business can't have two Events & Festivals listings with the same name (409).\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateEventListingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Listing published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Listing published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/EventListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `scheduleItems.\u003Cindex\u003E.\u003Cfield\u003E` and\n`ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`), or a rule checked against the data failed: start in the past, end not after\nthe start, activity outside the event's start and end, event type that doesn't exist, unknown or non-Nigerian state, schedule date in the\npast, repeated activity, repeated tier name, cover photo also in the gallery.\n",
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
                    "eventType": [
                      "Event type must be the id of an Events & Festivals sub-category"
                    ],
                    "scheduleItems.1.time": [
                      "time must be a 24-hour time in HH:MM format, e.g. 09:30 or 18:00"
                    ],
                    "scheduleItems.2.date": [
                      "date cannot be in the past"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role, or has not submitted business details yet"
          },
          "409": {
            "description": "The business already has an Events & Festivals listing with this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "List my Events & Festivals listings",
        "description": "The caller's own Events & Festivals listings, newest first, as cards: cover photo, name, location, description,\nrating, event type, dates and times, number of ticket tiers and the cheapest ticket price. Deleted listings are\nnot included; past events are (use `endsAt`, or `startsAt` when there is no end, to label them as ended).\n`lowestTicketPrice` is null when the event has no ticket tiers (show \"Free\").\nRequires the `business_owner` role.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
          }
        ],
        "responses": {
          "200": {
            "description": "The caller's events",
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
                        "$ref": "#/components/schemas/EventListingSummary"
                      }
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
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/listings/events/sub-categories": {
      "get": {
        "summary": "List the Events & Festivals sub-categories",
        "description": "The Event Type options for the event form, in display order: Corporate Events, Music & Entertainment, Cultural &\nTraditional, and so on. Show `name`; send `id` as `eventType` when creating or updating an event, and `slug` as\n`subCategories` in GET /hospitality/explore?categories=festival. Public: no token needed.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "The sub-categories (not paginated)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Sub-categories retrieved successfully"
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalitySubCategory"
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/listings/events/{id}": {
      "get": {
        "summary": "Get one of my Events & Festivals listings",
        "description": "Everything the event page shows: general details, the About text, location pin, contact and social links,\namenities, cover photo, gallery, promotional video, video tour link, schedule (in date and time order),\nticket types (in display order) and the overall rating.\n\n- `startDate`, `startTime`, `endDate`, `endTime`: as entered (Nigeria time).\n- `startsAt` / `endsAt`: the start and end as exact moments (ISO timestamps), for the countdown.\n- A ticket tier with price \"0.00\" is free entry.\n\nOnly the owner can fetch it; other owners' listings, deleted listings and ids of other listing types return 404.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
            "description": "The event",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/EventListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such event among the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Update one of my Events & Festivals listings",
        "description": "Partial update; every field follows the same rules as when creating the event.\n\n- Leave a field out to keep its current value. Optional fields (expected attendees, video tour link, email,\n  social links, promotional video) can be cleared with `null` or `\"\"`; required fields can be changed but\n  not cleared.\n- `eventType` (a sub-category `id`, checked as on create) can be changed but not cleared; `category` follows it.\n- `startDate` / `startTime` can be changed but not cleared; `endDate` / `endTime` can be cleared with `null`.\n  The start and end follow the same rules as on create; a part you change can't be in the past, and the current\n  schedule must still fit between the new start and end.\n- `scheduleItems` replaces the whole schedule (`[]` removes every activity). Leave it out to keep the schedule.\n- `ticketTiers` is the complete list after the update: a tier with the `id` of one of this event's tiers is\n  updated, a tier without an `id` is added, current tiers left out are removed (kept in the database as\n  deleted so bookings keep their history). `[]` removes every tier.\n- `galleryPhotoUrls` replaces the whole gallery; `coverPhotoUrl` and `promotionalVideoUrl` replace the file.\n- A new name must not match another of your Events & Festivals listings (409). An empty body is rejected.\n- If anything is invalid, nothing is changed.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
                "$ref": "#/components/schemas/UpdateEventListingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Event updated; returns the full listing with its schedule and tiers",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/EventListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field and per-item messages in `errors`), empty body, or a rule checked against the data failed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such event among the caller's listings (or it was deleted)"
          },
          "409": {
            "description": "Another of your Events & Festivals listings already has this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete one of my Events & Festivals listings",
        "description": "Soft delete: the event is marked deleted (`isDeleted = true`, `deletedAt` set) and stops appearing in every\nlisting and review endpoint. Nothing is removed from the database. Deleting it again returns 404.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
            "description": "Event deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such event among the caller's listings (or it was already deleted)"
          }
        }
      }
    },
    "/hospitality/listings/events/{id}/reviews": {
      "get": {
        "summary": "List an Events & Festivals listing's reviews",
        "description": "Reviews newest first, with the event's overall rating in `summary` (average to one decimal, and count).\nAny logged-in user can read reviews of a published event; the owner can always read their own event's.\nDeleted events, and ids of other listing types, return 404.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
            "description": "The reviews",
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
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such event, or it is not published, deleted, or its business or owner account has been deleted"
          }
        }
      },
      "post": {
        "summary": "Rate and review an Events & Festivals listing",
        "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published event.\nOne review per user per event (409 for a second one); owners can't review their own event (403).\nThe event owner is notified.\n",
        "tags": [
          "Hospitality Listings: Events & Festivals"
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
            "description": "Review added; `summary` is the event's updated overall rating",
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
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The caller owns this event"
          },
          "404": {
            "description": "No such event, or it is not published, deleted, or its business or owner account has been deleted"
          },
          "409": {
            "description": "The caller has already reviewed this event"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/listings/hotels": {
      "post": {
        "summary": "Create a Hotels & Resorts listing",
        "description": "Creates and publishes a Hotels & Resorts listing from the whole form (basic information, location & contact,\nrooms & pricing, media, operating hours & policies) in one request.\n\nThe name, description, tags, location & contact, amenities and media fields follow exactly the same rules as\nPOST /hospitality/listings/destinations (business details required, own uploads only, Nigerian state and map\npin, phone/email/social link checks, 3 to 15 gallery photos). Hotels have no dates.\n\n- `category` is the `slug` of a sub-category from GET /hospitality/listings/hotels/sub-categories.\n- `videoTourUrl` (optional) must link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok.\n- **Rooms** (`rooms`, optional, up to 50 room types): name (unique within the hotel, case-insensitive), price\n  per night in naira (at least 1, at most 2 decimal places), optional description, amenities (preset chips\n  or custom names, deduplicated), and optional `maxGuests` and `roomCount`.\n- **Policies**: `checkInTime` and `checkOutTime` (24-hour HH:MM, Nigeria time; \"9:30\" is stored as \"09:30\")\n  and `cancellationPolicy` are required; the house rules are true/false (default false); `additionalNote` is\n  optional plain text.\n\nErrors on rooms are reported per room, e.g. `rooms.1.pricePerNight`.\nA business can't have two Hotels & Resorts listings with the same name (409).\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateHotelListingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Listing published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Listing published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/HotelListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `rooms.\u003Cindex\u003E.\u003Cfield\u003E`), or a rule checked\nagainst the data failed: state not found or not in Nigeria, repeated room name, cover photo also in the gallery.\n",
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
                    "rooms.0.pricePerNight": [
                      "Price per night must be at least 1"
                    ],
                    "checkInTime": [
                      "checkInTime must be a 24-hour time in HH:MM format, e.g. 09:30 or 18:00"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role, or has not submitted business details yet"
          },
          "409": {
            "description": "The business already has a Hotels & Resorts listing with this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "List my Hotels & Resorts listings",
        "description": "The caller's own Hotels & Resorts listings, newest first, as cards: cover photo, name, location, description,\nrating, number of room types and the cheapest room per night. Deleted listings are not included.\n`lowestPricePerNight` is null when the hotel has no room types yet. Hotels have no dates.\nRequires the `business_owner` role.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
          }
        ],
        "responses": {
          "200": {
            "description": "The caller's hotels",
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
                        "$ref": "#/components/schemas/HotelListingSummary"
                      }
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
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/listings/hotels/sub-categories": {
      "get": {
        "summary": "List the Hotels & Resorts sub-categories",
        "description": "The Category options for the hotel form, in display order: Luxury Hotel, Beach Resort, Budget Hotel, Safari\nLodge. Show `name`; send `slug` as `category` when creating or updating a hotel, or as `subCategories` in\nGET /hospitality/explore?categories=hotel. Public: no token needed.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "The sub-categories (not paginated)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Sub-categories retrieved successfully"
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalitySubCategory"
                          }
                        }
                      }
                    }
                  ]
                },
                "example": {
                  "success": true,
                  "statusCode": 200,
                  "message": "Sub-categories retrieved successfully",
                  "data": [
                    {
                      "id": "8d1f3c52-6b0e-4c1a-9a51-2f7c9e4b1a20",
                      "name": "Luxury Hotel",
                      "slug": "luxury_hotel"
                    },
                    {
                      "id": "3f0a7c1e-52d4-4b8e-8c65-91d2b7e4f013",
                      "name": "Beach Resort",
                      "slug": "beach_resort"
                    }
                  ],
                  "errors": null
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/listings/hotels/{id}": {
      "get": {
        "summary": "Get one of my Hotels & Resorts listings",
        "description": "Everything the hotel page shows: general details, the About text, location pin, contact and social links,\namenities, cover photo, gallery, promotional video, video tour link, room types (in display order, with their\namenities), check-in/check-out times, cancellation policy, house rules and the overall rating.\nOnly the owner can fetch it; other owners' listings, deleted listings and ids of other listing types return 404.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
            "description": "The hotel",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HotelListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such hotel among the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Update one of my Hotels & Resorts listings",
        "description": "Partial update; every field follows the same rules as when creating the hotel.\n\n- Leave a field out to keep its current value. Optional fields (video tour link, additional note, email,\n  social links, promotional video) can be cleared with `null` or `\"\"`; required fields (including check-in,\n  check-out, cancellation policy and the house rules) can be changed but not cleared.\n- `rooms` is the complete list of room types after the update: a room with the `id` of one of this hotel's\n  room types is updated, a room without an `id` is added, current room types left out are removed (kept in the\n  database as deleted so bookings keep their history). `[]` removes every room type.\n- `galleryPhotoUrls` replaces the whole gallery; `coverPhotoUrl` and `promotionalVideoUrl` replace the file.\n- A new name must not match another of your Hotels & Resorts listings (409). An empty body is rejected.\n- If anything is invalid, nothing is changed.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
                "$ref": "#/components/schemas/UpdateHotelListingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Hotel updated; returns the full listing with its room types",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HotelListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field and per-room messages in `errors`), empty body, or a rule checked against the data failed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such hotel among the caller's listings (or it was deleted)"
          },
          "409": {
            "description": "Another of your Hotels & Resorts listings already has this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete one of my Hotels & Resorts listings",
        "description": "Soft delete: the hotel is marked deleted (`isDeleted = true`, `deletedAt` set) and stops appearing in every\nlisting and review endpoint. Nothing is removed from the database. Deleting it again returns 404.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
            "description": "Hotel deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such hotel among the caller's listings (or it was already deleted)"
          }
        }
      }
    },
    "/hospitality/listings/hotels/{id}/reviews": {
      "get": {
        "summary": "List a Hotels & Resorts listing's reviews",
        "description": "Reviews newest first, with the hotel's overall rating in `summary` (average to one decimal, and count).\nAny logged-in user can read reviews of a published hotel; the owner can always read their own hotel's.\nDeleted hotels, and ids of other listing types, return 404.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
            "description": "The reviews",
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
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such hotel, or it is not published, deleted, or its business or owner account has been deleted"
          }
        }
      },
      "post": {
        "summary": "Rate and review a Hotels & Resorts listing",
        "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published hotel.\nOne review per user per hotel (409 for a second one); owners can't review their own hotel (403).\nThe hotel owner is notified.\n",
        "tags": [
          "Hospitality Listings: Hotels & Resorts"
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
            "description": "Review added; `summary` is the hotel's updated overall rating",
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
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The caller owns this hotel"
          },
          "404": {
            "description": "No such hotel, or it is not published, deleted, or its business or owner account has been deleted"
          },
          "409": {
            "description": "The caller has already reviewed this hotel"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/listings/arts-culture": {
      "post": {
        "summary": "Create an Arts & Culture listing",
        "description": "Creates and publishes an Arts & Culture listing (museum, gallery, cultural centre, art space) from the whole\nform (basic information, location & contact, facilities & amenities, media) in one request.\n\nThe basic information, location & contact, amenities and media fields follow exactly the same rules as\nPOST /hospitality/listings/destinations (business details required, own uploads only, Nigerian state and map\npin, phone/email/social link checks, 3 to 15 gallery photos). Arts & Culture has no dates, price or expected\nnumber.\n\n`category` is the `slug` of a sub-category from GET /hospitality/listings/arts-culture/sub-categories.\n\n**Also accepted (optional)**\n- `videoTourUrl`: a link to a video on YouTube, Vimeo, Facebook, Instagram or TikTok.\n- `openingTime` and `closingTime`: daily opening hours, 24-hour HH:MM, Nigeria time. Send both or neither;\n  they can't be the same. A closing time earlier than the opening time means the venue closes after midnight.\n- `ticketTiers`: admission tiers in display order, up to 20 (e.g. \"General Admission\", 0, with its perks as the\n  description). Leave out (or send []) for free entry. Same rules as Parks & Nature tiers; errors are reported\n  as `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`.\n\nA business can't have two Arts & Culture listings with the same name (409).\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateArtsCultureListingDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Listing published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Listing published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/ArtsCultureListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`, repeated tier\nnames and opening hours that don't go together), or a rule checked against the data failed: state not\nfound or not in Nigeria, cover photo also in the gallery.\n",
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
                    "closingTime": [
                      "Closing time is required when an opening time is set"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role, or has not submitted business details yet"
          },
          "409": {
            "description": "The business already has an Arts & Culture listing with this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "List my Arts & Culture listings",
        "description": "The caller's own Arts & Culture listings, newest first, as cards: cover photo, name, location, description,\nrating, opening hours, number of ticket tiers and the cheapest ticket price. Deleted listings are not included.\n`lowestTicketPrice` is null when there are no tiers (show \"Free\"). Requires the `business_owner` role.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
          }
        ],
        "responses": {
          "200": {
            "description": "The caller's Arts & Culture listings",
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
                        "$ref": "#/components/schemas/ArtsCultureListingSummary"
                      }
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
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/listings/arts-culture/sub-categories": {
      "get": {
        "summary": "List the Arts & Culture sub-categories",
        "description": "The Category options for the Arts & Culture form, in display order: Art Gallery, Museum, Cultural Center,\nTheatre, Exhibition Space. Show `name`; send `slug` as `category` when creating or updating a listing, or as\n`subCategories` in GET /hospitality/explore?categories=arts-culture. Public: no token needed.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "The sub-categories (not paginated)",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Sub-categories retrieved successfully"
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalitySubCategory"
                          }
                        }
                      }
                    }
                  ]
                },
                "example": {
                  "success": true,
                  "statusCode": 200,
                  "message": "Sub-categories retrieved successfully",
                  "data": [
                    {
                      "id": "8d1f3c52-6b0e-4c1a-9a51-2f7c9e4b1a20",
                      "name": "Art Gallery",
                      "slug": "art_gallery"
                    },
                    {
                      "id": "3f0a7c1e-52d4-4b8e-8c65-91d2b7e4f013",
                      "name": "Museum",
                      "slug": "museum"
                    }
                  ],
                  "errors": null
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/listings/arts-culture/{id}": {
      "get": {
        "summary": "Get one of my Arts & Culture listings",
        "description": "Everything the listing page shows: general details, the About text, location pin, contact and social links,\namenities, cover photo, gallery, promotional video, video tour link, opening hours, admission tiers (in display\norder) and the overall rating. Only the owner can fetch it; other owners' listings, deleted listings and ids\nof other listing types return 404.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/ArtsCultureListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such Arts & Culture listing among the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "summary": "Update one of my Arts & Culture listings",
        "description": "Partial update; every field follows the same rules as when creating the listing.\n\n- Leave a field out to keep its current value. Optional fields (email, social links, promotional video, video\n  tour link) can be cleared with `null` or `\"\"`; required fields can be changed but not cleared.\n- `galleryPhotoUrls` replaces the whole gallery; `coverPhotoUrl` and `promotionalVideoUrl` replace the file.\n- **Opening hours:** a time left out keeps its current value. After the update the hours must be both set or\n  both empty: send both as `null` to remove them; setting only one when there are none is rejected.\n- **Ticket tiers:** `ticketTiers` is the complete list after the update, in display order. A tier with the\n  `id` of one of this listing's tiers is updated; a tier without an `id` is added; current tiers left out are\n  removed (kept in the database as deleted so bookings that used them keep their history). `[]` removes\n  every tier (free entry). Leave `ticketTiers` out to keep the tiers as they are.\n- A new name must not match another of your Arts & Culture listings (409). An empty body is rejected.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
                "$ref": "#/components/schemas/UpdateArtsCultureListingDto"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Listing updated; returns the full listing with its current tiers",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/ArtsCultureListingResponse"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed (per-field messages in `errors`, including `ticketTiers.\u003Cindex\u003E.\u003Cfield\u003E`, an `id` that\nisn't one of this listing's tiers, repeated tier names, or opening hours that don't go together), empty\nbody, or a cross-field rule failed\n",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such Arts & Culture listing among the caller's listings (or it was deleted)"
          },
          "409": {
            "description": "Another of your Arts & Culture listings already has this name"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "delete": {
        "summary": "Delete one of my Arts & Culture listings",
        "description": "Soft delete: the listing is marked deleted (`isDeleted = true`, `deletedAt` set) and stops appearing in every\nlisting and review endpoint. Nothing is removed from the database. Deleting it again returns 404.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
            "description": "Listing deleted",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "No such Arts & Culture listing among the caller's listings (or it was already deleted)"
          }
        }
      }
    },
    "/hospitality/listings/arts-culture/{id}/reviews": {
      "get": {
        "summary": "List an Arts & Culture listing's reviews",
        "description": "Reviews newest first, with the listing's overall rating in `summary` (average to one decimal, and count).\nAny logged-in user can read reviews of a published listing; the owner can always read their own listing's.\nDeleted listings, and ids of other listing types, return 404.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
            "description": "The reviews",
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
                    "pagination": {
                      "$ref": "#/components/schemas/Pagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid page or limit",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such listing, or it is not published, deleted, or its business or owner account has been deleted"
          }
        }
      },
      "post": {
        "summary": "Rate and review an Arts & Culture listing",
        "description": "Adds the caller's rating (1 to 5, one decimal place) and written review to a published Arts & Culture listing.\nOne review per user per listing (409 for a second one); owners can't review their own listing (403).\nThe owner is notified.\n",
        "tags": [
          "Hospitality Listings: Arts & Culture"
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
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The caller owns this listing"
          },
          "404": {
            "description": "No such listing, or it is not published, deleted, or its business or owner account has been deleted"
          },
          "409": {
            "description": "The caller has already reviewed this listing"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/reviews/filters": {
      "get": {
        "summary": "Get the Reviews page's filter options",
        "description": "The options for the Reviews page's two dropdowns, in one call:\n\n- `listingTypes` for \"All Listing\": every listing type with its label. Send the `value` as `listingType`.\n- `listings` for \"All Businesses\": the caller's listings (any status, not deleted), sorted by name. Send\n  the `id` as `listingId`. Each has its `listingType`, so the page can show only the listings of the type\n  picked in the other dropdown.\n",
        "tags": [
          "Hospitality Reviews"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The filter options",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "message": {
                          "example": "Review filters retrieved successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityReviewFilters"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          }
        }
      }
    },
    "/hospitality/reviews": {
      "get": {
        "summary": "Get reviews of my listings",
        "description": "The Reviews page: guests' reviews of all the caller's listings, newest first. Deleted reviews and reviews\nof deleted listings are left out.\n\n**Filters** (combine freely; leave out, or send empty, for All):\n- `listingType`: \"All Listing\", one listing type.\n- `listingId`: \"All Businesses\", one of the caller's listings (ids from GET /hospitality/reviews/filters).\n  Another owner's or a deleted listing gives 404.\n- `search`: words in the reviewer's name, the listing's name or the review. Blank means no search.\n\n**Load more:** the first request has no `cursor`. While `pagination.hasMore` is true, show \"Load more\"; it\nsends the same filters with `cursor` set to `pagination.nextCursor` and appends the results. When a filter\nor the search changes, start again without `cursor`. Reviews posted while the page is open don't shift\nlater pages, so no card repeats.\n",
        "tags": [
          "Hospitality Reviews"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "query",
            "name": "listingType",
            "schema": {
              "type": "string",
              "enum": [
                "city_destination",
                "event_festival",
                "park_nature",
                "hotel_resort",
                "arts_culture"
              ]
            }
          },
          {
            "in": "query",
            "name": "listingId",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "in": "query",
            "name": "search",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          },
          {
            "in": "query",
            "name": "cursor",
            "description": "The previous page's `pagination.nextCursor`; leave out for the first page",
            "schema": {
              "type": "string",
              "format": "uuid"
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
            "description": "One page of reviews",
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
                        "$ref": "#/components/schemas/HospitalityOwnerReview"
                      }
                    },
                    "pagination": {
                      "$ref": "#/components/schemas/CursorPagination"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid filter, search, cursor or limit (per-field messages in `errors`)",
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
                    "listingType": [
                      "listingType must be one of: city_destination, event_festival, park_nature, hotel_resort, arts_culture"
                    ],
                    "cursor": [
                      "cursor must be the nextCursor of the previous page"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "description": "The user does not have the business_owner role"
          },
          "404": {
            "description": "`listingId` is not one of the caller's listings (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/timeline/modules": {
      "get": {
        "summary": "List timeline modules",
        "description": "The modules (categories) a post can belong to, for the New Post form's dropdown and the timeline's filter chips.",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "The modules",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "value": {
                                "type": "string",
                                "example": "festival"
                              },
                              "label": {
                                "type": "string",
                                "example": "Festival"
                              }
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/timeline": {
      "post": {
        "summary": "Create a timeline post",
        "description": "Publishes a post on the Hospitality & Tour timeline. **Any logged-in user** can post, not only business owners.\n\n- `title`: 3 to 150 characters, plain text, must contain letters.\n- `module`: the category, one of GET /hospitality/timeline/modules.\n- `content`: rich text (HTML) from the editor. Only formatting is kept (bold, italic, underline, text size,\n  headings h1–h3, ordered and bullet lists, alignment); scripts, links, images, iframes and other styles are\n  removed. The visible text must be 10 to 5,000 characters and contain letters.\n- `mediaUrls`: up to 10 photos (POST /upload: PNG, JPG or WebP, at least 300px on each side) and videos\n  (POST /upload/video: MP4, MOV or WebM with a playable picture), in display order; the first is the\n  thumbnail. They must be the caller's own uploads. Errors are listed under `mediaUrls`.\n- `youtubeUrl`: the \"Event Link (youtube)\", a link to one YouTube video (watch, youtu.be, shorts, live or embed\n  link); stored as `https://www.youtube.com/watch?v=\u003Cid\u003E`.\n- At least one photo/video **or** a YouTube link is required. With only a YouTube link, the thumbnail is the\n  YouTube video's picture.\n",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateHospitalityTimelinePostDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Post published",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "message": {
                          "example": "Post published successfully"
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityTimelinePost"
                        }
                      }
                    }
                  ]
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
                    "module": [
                      "Module must be one of: events, festival, season, documentary, gist, interview"
                    ],
                    "mediaUrls": [
                      "Add at least one photo or video, or a YouTube link"
                    ]
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      },
      "get": {
        "summary": "Get the timeline",
        "description": "Timeline posts as cards, newest first. Login required. Filter with `module` (a filter chip; leave out for\nAll), `search` (words in the title or content) and `mine=true` (only the caller's posts).\n",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "query",
            "name": "module",
            "schema": {
              "type": "string",
              "enum": [
                "events",
                "festival",
                "season",
                "documentary",
                "gist",
                "interview"
              ]
            }
          },
          {
            "in": "query",
            "name": "search",
            "schema": {
              "type": "string",
              "minLength": 2,
              "maxLength": 100
            }
          },
          {
            "in": "query",
            "name": "mine",
            "schema": {
              "type": "boolean"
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
              "default": 12
            }
          }
        ],
        "responses": {
          "200": {
            "description": "The timeline",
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
                      "example": "Timeline retrieved successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/HospitalityTimelinePostCard"
                      }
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
            "description": "Invalid filter, search or page",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/timeline/comments/{commentId}/replies": {
      "get": {
        "summary": "List replies to a comment",
        "description": "Replies in reading order (oldest first). Passing the id of a reply lists its whole thread.",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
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
            "description": "The replies",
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
                      "example": "Replies retrieved successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/HospitalityTimelineComment"
                      }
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
            "description": "Invalid page or limit"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment (or its post was deleted)"
          }
        }
      },
      "post": {
        "summary": "Reply to a comment",
        "description": "Adds a reply. Replies are one level deep: replying to a reply adds to the same thread under the top-level\ncomment. Plain text, 1 to 1,000 characters, no HTML. The comment's author is notified.\n",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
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
                "$ref": "#/components/schemas/CreateHospitalityTimelineCommentDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Reply added",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityTimelineComment"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment (or its post was deleted)"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/timeline/comments/{commentId}/like": {
      "post": {
        "summary": "Like a comment or reply",
        "description": "Idempotent; liking a comment you already like changes nothing. Returns the new like count.",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Liked",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "commentId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 2
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment (or its post was deleted)"
          }
        }
      },
      "delete": {
        "summary": "Unlike a comment or reply",
        "description": "Idempotent; unliking a comment you don't like changes nothing.",
        "tags": [
          "Hospitality Timeline"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "path",
            "name": "commentId",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Unliked (same response shape as liking, with likedByMe false)"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such comment (or its post was deleted)"
          }
        }
      }
    },
    "/hospitality/timeline/{id}": {
      "get": {
        "summary": "Get a timeline post",
        "description": "Everything the post page shows: title, module, rich-text content (sanitised HTML), photos and videos, YouTube\nlink, author, view/like/comment counts and whether the caller liked it.\n\n**Views:** opening a post counts as a view the first time each user opens it. The same user opening it again\nlater doesn't count, and the author's own visits never count. `viewsCount` in the response already includes\nthe caller's view.\n",
        "tags": [
          "Hospitality Timeline"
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
            "description": "The post",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "$ref": "#/components/schemas/HospitalityTimelinePost"
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/hospitality/timeline/{id}/related": {
      "get": {
        "summary": "Get related posts",
        "description": "Posts for the \"Related Events\" column: the most viewed posts in the same module, then, if the module has too\nfew, the newest posts from other modules. The post itself is never included.\n",
        "tags": [
          "Hospitality Timeline"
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
            "name": "limit",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 20,
              "default": 6
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Related posts",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "array",
                          "items": {
                            "$ref": "#/components/schemas/HospitalityTimelinePostCard"
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid limit"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)"
          }
        }
      }
    },
    "/hospitality/timeline/{id}/like": {
      "post": {
        "summary": "Like a post",
        "description": "Idempotent; liking a post you already like changes nothing. Returns the new like count.",
        "tags": [
          "Hospitality Timeline"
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
            "description": "Liked",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "data": {
                          "type": "object",
                          "properties": {
                            "postId": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "likedByMe": {
                              "type": "boolean",
                              "example": true
                            },
                            "likesCount": {
                              "type": "integer",
                              "example": 120
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)"
          }
        }
      },
      "delete": {
        "summary": "Unlike a post",
        "description": "Idempotent; unliking a post you don't like changes nothing.",
        "tags": [
          "Hospitality Timeline"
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
            "description": "Unliked (same response shape as liking, with likedByMe false)"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)"
          }
        }
      }
    },
    "/hospitality/timeline/{id}/comments": {
      "get": {
        "summary": "List a post's comments",
        "description": "Top-level comments, newest first, each with its like count, whether the caller liked it, and its reply count\n(fetch replies from GET /hospitality/timeline/comments/{commentId}/replies). `commentsCount` is the post's\ntotal including replies (\"240+ Comments\").\n",
        "tags": [
          "Hospitality Timeline"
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
            "description": "The comments",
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
                      "example": "Comments retrieved successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/HospitalityTimelineComment"
                      }
                    },
                    "commentsCount": {
                      "type": "integer",
                      "example": 240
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
            "description": "Invalid page or limit"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)"
          }
        }
      },
      "post": {
        "summary": "Comment on a post",
        "description": "Plain text, 1 to 1,000 characters, no HTML. The post's author is notified.",
        "tags": [
          "Hospitality Timeline"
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
                "$ref": "#/components/schemas/CreateHospitalityTimelineCommentDto"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Comment added; `commentsCount` is the post's new total",
            "content": {
              "application/json": {
                "schema": {
                  "allOf": [
                    {
                      "$ref": "#/components/schemas/SuccessResponse"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "statusCode": {
                          "example": 201
                        },
                        "data": {
                          "$ref": "#/components/schemas/HospitalityTimelineComment"
                        },
                        "commentsCount": {
                          "type": "integer",
                          "example": 241
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Validation failed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidationErrorResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "No such post (or it was deleted)"
          },
          "429": {
            "$ref": "#/components/responses/TooManyRequests"
          }
        }
      }
    },
    "/hospitality/notifications": {
      "get": {
        "summary": "Get Hospitality & Tour notifications",
        "description": "Paginated Hospitality & Tour notifications of the authenticated user, newest first.\nProperty notifications are not included. `actor` is the user whose action triggered the\nnotification (name and avatar), or null for system notifications.\n",
        "tags": [
          "Hospitality Notifications"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "parameters": [
          {
            "in": "query",
            "name": "status",
            "description": "Omit for all",
            "schema": {
              "type": "string",
              "enum": [
                "read",
                "unread"
              ]
            }
          },
          {
            "in": "query",
            "name": "page",
            "schema": {
              "type": "integer",
              "default": 1
            }
          },
          {
            "in": "query",
            "name": "limit",
            "schema": {
              "type": "integer",
              "default": 20
            }
          }
        ],
        "responses": {
          "200": {
            "description": "List of notifications"
          },
          "400": {
            "description": "Invalid status"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/notifications/unread-count": {
      "get": {
        "summary": "Get Hospitality & Tour unread count",
        "tags": [
          "Hospitality Notifications"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Unread notification count"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/notifications/mark-all-read": {
      "post": {
        "summary": "Mark all Hospitality & Tour notifications as read",
        "description": "Property notifications are not affected.",
        "tags": [
          "Hospitality Notifications"
        ],
        "security": [
          {
            "bearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "All notifications marked as read"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/hospitality/notifications/{id}/read": {
      "post": {
        "summary": "Mark a Hospitality & Tour notification as read",
        "tags": [
          "Hospitality Notifications"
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
            "description": "Notification marked as read"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "Notification not found"
          }
        }
      }
    },
    "/hospitality/notifications/{id}": {
      "delete": {
        "summary": "Delete a Hospitality & Tour notification",
        "tags": [
          "Hospitality Notifications"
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
            "description": "Notification deleted"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "description": "Notification not found"
          }
        }
      }
    }
  },
  "tags": [
    {
      "name": "Hospitality Businesses",
      "description": "The business owner's business details and payout bank account. Submit these before creating any listing."
    },
    {
      "name": "Hospitality Blogs",
      "description": "Blogs: anyone can read, search and filter them; any logged-in user can write, schedule, publish and delete their own, and like, save, rate, comment on and reply to blogs, and follow authors. Each reader's view counts once."
    },
    {
      "name": "Hospitality Bookings",
      "description": "Booking a listing: price the selection, book tickets (events, parks, museums, destinations) or a hotel stay, pay on the provider's checkout page, confirm the payment, and see or download your bookings' tickets. Tickets are emailed once the payment is confirmed."
    },
    {
      "name": "Hospitality Booking Management",
      "description": "The business owner's Booking Management page: bookings for their listings, filtered and searched, checking guests in with the 4-digit code on their ticket, and cancelling bookings with a reason."
    },
    {
      "name": "Hospitality Calendar",
      "description": "The business owner's Calendar page: confirmed bookings across all their listings for a day, week or month, with times taken from the listings, filtered by listing type, listing or search."
    },
    {
      "name": "Hospitality Events",
      "description": "The public Events & Festivals page: featured events and upcoming events, filtered by sub-category and search. No token needed."
    },
    {
      "name": "Hospitality Explore",
      "description": "Browsing listings: any logged-in user can explore every listing type on one ranked page in one card format (categories, sub-categories, location, price, dates, rating, distance filters), get the categories with counts and sub-categories, view any listing by id, and read or post its reviews."
    },
    {
      "name": "Hospitality Favorites",
      "description": "Any logged-in user can favourite listings of every type (the heart), un-favourite them and list their favourites. Explore cards and listing pages say whether each listing is a favourite (isFavorite)."
    },
    {
      "name": "Hospitality Listings: Cities & Destinations",
      "description": "My Listings → Cities & Destinations: create (the whole form in one request), list, get, update and delete the business owner's own listings, and read or post reviews."
    },
    {
      "name": "Hospitality Listings: Parks & Nature",
      "description": "My Listings → Parks & Nature: create (the whole form in one request), list, get, update and delete the business owner's own listings, and read or post reviews. Prices are ticket tiers."
    },
    {
      "name": "Hospitality Listings: Events & Festivals",
      "description": "My Listings → Events & Festivals: create (the whole form in one request), list, get, update and delete the business owner's own listings, and read or post reviews. Includes start/end dates and times, the schedule and ticket tiers."
    },
    {
      "name": "Hospitality Listings: Hotels & Resorts",
      "description": "My Listings → Hotels & Resorts: create (the whole form in one request), list, get, update and delete the business owner's own listings, and read or post reviews. Includes room types, check-in/out times, cancellation policy and house rules."
    },
    {
      "name": "Hospitality Listings: Arts & Culture",
      "description": "My Listings → Arts & Culture: create (the whole form in one request), list, get, update and delete the business owner's own listings, and read or post reviews. Includes optional opening hours and admission tiers."
    },
    {
      "name": "Hospitality Reviews",
      "description": "The business owner's Reviews page: guests' reviews across all their listings, filtered by listing type, listing or search, with Load more."
    },
    {
      "name": "Hospitality Timeline",
      "description": "The Hospitality & Tour timeline: any logged-in user can post. Posts, the feed (filter by module, search, mine), post details (opening one counts a unique view), related posts, likes, comments and replies."
    },
    {
      "name": "Hospitality Notifications",
      "description": "In-app notifications for the Hospitality & Tour service."
    }
  ]
}