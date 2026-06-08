package handlers

import (
	"reflect"
	"testing"
)

func TestSplitNonEmpty(t *testing.T) {
	tests := []struct {
		name string
		in   string
		want []string
	}{
		{"empty string", "", []string{}},
		{"single value", "a", []string{"a"}},
		{"comma separated", "a,b,c", []string{"a", "b", "c"}},
		{"trailing comma keeps empty", "a,b,", []string{"a", "b", ""}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := splitNonEmpty(tt.in)
			if !reflect.DeepEqual(got, tt.want) {
				t.Errorf("splitNonEmpty(%q) = %v, want %v", tt.in, got, tt.want)
			}
		})
	}
}

func TestSplitNonEmpty_NeverNil(t *testing.T) {
	// JSON consumers expect [] not null — ensure splitNonEmpty always returns
	// a non-nil slice.
	got := splitNonEmpty("")
	if got == nil {
		t.Fatal("splitNonEmpty(\"\") returned nil; expected empty slice")
	}
}

func TestEncodeDecodeLevelStates_RoundTrip(t *testing.T) {
	in := []LevelState{
		{ID: 1, Stars: 3, Status: "completed"},
		{ID: 2, Stars: 0, Status: "locked"},
	}
	encoded, err := encodeLevelStates(in)
	if err != nil {
		t.Fatalf("encode: %v", err)
	}
	if encoded == "" {
		t.Fatal("expected non-empty encoded string")
	}

	decoded := decodeLevelStates(encoded)
	if !reflect.DeepEqual(decoded, in) {
		t.Errorf("round-trip mismatch:\n  got:  %+v\n  want: %+v", decoded, in)
	}
}

func TestDecodeLevelStates_HandlesEmptyAndMalformed(t *testing.T) {
	tests := []struct {
		name string
		in   string
	}{
		{"empty", ""},
		{"whitespace only", "   "},
		{"malformed JSON", "{not-valid"},
		{"wrong shape", `{"foo": "bar"}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := decodeLevelStates(tt.in)
			if got == nil {
				t.Fatal("decodeLevelStates returned nil; expected empty slice")
			}
			if len(got) != 0 {
				t.Errorf("expected empty slice for input %q, got %v", tt.in, got)
			}
		})
	}
}
