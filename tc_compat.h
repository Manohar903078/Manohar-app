#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define clrscr() ((void)0)
static int getch(void) { return getchar(); }
#define getche getch
/* Turbo C string helper that glibc does not have: reverse a string in place */
#ifndef strrev
static char *strrev(char *s) { int i = 0, j = (int)strlen(s) - 1; char t; while (i < j) { t = s[i]; s[i] = s[j]; s[j] = t; i++; j--; } return s; }
#endif
