FROM golang:1.22-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
# -ldflags="-s -w" strips debug symbols (shrinks the binary ~40%)
# -trimpath removes local paths from stack traces for leaner images
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -trimpath -o hurpin-server .

FROM alpine:3.19

RUN apk --no-cache add ca-certificates

WORKDIR /app
COPY --from=builder /app/hurpin-server .

EXPOSE 8080

CMD ["./hurpin-server"]
